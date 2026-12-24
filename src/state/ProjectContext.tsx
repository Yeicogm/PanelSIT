import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import {
  cloneProject,
  createEmptyProject,
  createImageLayer,
  createTextLayer,
  nextLayerId,
  DEFAULT_PANEL_HEIGHT,
  DEFAULT_PANEL_WIDTH,
  DEFAULT_TEXT_WIDTH,
  PROJECT_VERSION,
  type CanvasSpec,
  type ImageLayer,
  type Layer,
  type Project,
  type TextLayer
} from '../model/project';
import { contrastingTextColor, initialImagePlacement, scaleLayersToCanvas } from '../model/geometry';
import { composePanel } from '../model/composition';
import { browserTextMeasurer } from '../canvas/measure';
import { createAssetId, decodeImageBlob, isAcceptedImageType, type AssetEntry } from '../storage/assets';
import { applyColorKey, type Rgb } from '../model/chroma';
import { deleteAsset, putAsset } from '../storage/db';
import { appReducer, createInitialState } from './projectReducer';
import {
  ProjectContext,
  type ProjectActions,
  type ProjectContextValue,
  type WizardComposition
} from './context';

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => createInitialState(createEmptyProject()));
  const [assets, setAssets] = useState<Record<string, AssetEntry>>({});
  const [previousCanvas, setPreviousCanvas] = useState<CanvasSpec | null>(null);
  const projectRef = useRef<Project>(state.history.present);
  const assetsRef = useRef<Record<string, AssetEntry>>({});

  useEffect(() => {
    projectRef.current = state.history.present;
  }, [state.history.present]);

  useEffect(() => {
    assetsRef.current = assets;
  }, [assets]);

  const project = state.history.present;

  const addText = useCallback(() => {
    const id = nextLayerId();
    dispatch({
      type: 'apply',
      updater: (current) => {
        const width = Math.max(80, Math.min(DEFAULT_TEXT_WIDTH, current.canvas.width - 40));
        const fontSize = Math.max(16, Math.round(current.canvas.height / 8));
        const layer = createTextLayer({
          id,
          x: Math.round((current.canvas.width - width) / 2),
          y: Math.round((current.canvas.height - fontSize * 1.25) / 2),
          width,
          fontSize,
          fill: contrastingTextColor(current.canvas.background)
        });
        return { ...current, layers: [...current.layers, layer] };
      }
    });
    dispatch({ type: 'select', id });
  }, []);

  const addImages = useCallback(async (files: File[]): Promise<number> => {
    const accepted = files.filter((file) => isAcceptedImageType(file.type));
    const prepared: { id: string; blob: Blob; canvas: HTMLCanvasElement; name: string }[] = [];

    for (const file of accepted) {
      try {
        const blob = file.slice(0, file.size, file.type);
        const canvas = await decodeImageBlob(blob);
        prepared.push({ id: createAssetId(), blob, canvas, name: file.name });
      } catch {
        // A file that cannot be decoded is skipped.
      }
    }

    if (prepared.length === 0) {
      return 0;
    }

    dispatch({
      type: 'apply',
      updater: (current) => {
        const layers = [...current.layers];
        for (const item of prepared) {
          const placement = initialImagePlacement(item.canvas.width, item.canvas.height, current.canvas);
          layers.push(
            createImageLayer({
              assetId: item.id,
              x: placement.x,
              y: placement.y,
              width: placement.width,
              height: placement.height
            })
          );
        }
        return { ...current, layers };
      }
    });

    setAssets((current) => {
      const next = { ...current };
      for (const item of prepared) {
        next[item.id] = { id: item.id, blob: item.blob, canvas: item.canvas, name: item.name, mime: item.blob.type };
      }
      return next;
    });

    for (const item of prepared) {
      await putAsset({
        id: item.id,
        blob: item.blob,
        name: item.name,
        mime: item.blob.type,
        createdAt: Date.now()
      });
    }

    return prepared.length;
  }, []);

  const updateLayer = useCallback(
    (id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string) => {
      dispatch({
        type: 'apply',
        updater: (current) => ({
          ...current,
          layers: current.layers.map((layer) =>
            layer.id === id ? ({ ...layer, ...patch } as Layer) : layer
          )
        }),
        coalesceKey
      });
    },
    []
  );

  const deleteLayer = useCallback((id: string) => {
    const target = projectRef.current.layers.find((layer) => layer.id === id);
    dispatch({
      type: 'apply',
      updater: (current) => ({
        ...current,
        layers: current.layers.filter((layer) => layer.id !== id)
      })
    });
    dispatch({ type: 'select', id: null });
    if (target && target.type === 'image') {
      const assetId = target.assetId;
      setAssets((current) => {
        if (!current[assetId]) {
          return current;
        }
        const next = { ...current };
        delete next[assetId];
        return next;
      });
      void deleteAsset(assetId).catch(() => undefined);
    }
  }, []);

  const moveLayer = useCallback((id: string, direction: 'up' | 'down') => {
    dispatch({
      type: 'apply',
      updater: (current) => {
        const index = current.layers.findIndex((layer) => layer.id === id);
        if (index < 0) {
          return current;
        }
        const target = direction === 'up' ? index + 1 : index - 1;
        if (target < 0 || target >= current.layers.length) {
          return current;
        }
        const layers = [...current.layers];
        const moved = layers[index];
        layers[index] = layers[target];
        layers[target] = moved;
        return { ...current, layers };
      }
    });
  }, []);

  const setCanvasSize = useCallback((width: number, height: number) => {
    setPreviousCanvas({ ...projectRef.current.canvas });
    dispatch({
      type: 'apply',
      updater: (current) => ({
        ...current,
        canvas: { ...current.canvas, width, height }
      })
    });
  }, []);

  const setBackground = useCallback((background: string) => {
    dispatch({
      type: 'apply',
      updater: (current) => ({ ...current, canvas: { ...current.canvas, background } })
    });
  }, []);

  const scaleLayersToCurrentSize = useCallback(() => {
    const from = previousCanvas ?? projectRef.current.canvas;
    dispatch({
      type: 'apply',
      updater: (current) => ({
        ...current,
        layers: scaleLayersToCanvas(current.layers, from, current.canvas)
      })
    });
    setPreviousCanvas(null);
  }, [previousCanvas]);

  const removeBackgroundColor = useCallback(
    async (layerId: string, key: Rgb, tolerance: number, feather: number): Promise<void> => {
      const layer = projectRef.current.layers.find((item) => item.id === layerId);
      if (!layer || layer.type !== 'image') {
        return;
      }
      const asset = assetsRef.current[layer.assetId];
      const source = asset?.canvas;
      if (!source) {
        return;
      }
      const context = source.getContext('2d');
      if (!context) {
        return;
      }
      const imageData = context.getImageData(0, 0, source.width, source.height);
      const result = applyColorKey(imageData.data, key, { tolerance, feather });
      if (result.removed === 0) {
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = source.width;
      canvas.height = source.height;
      const target = canvas.getContext('2d');
      if (!target) {
        return;
      }
      target.putImageData(new ImageData(result.data, source.width, source.height), 0, 0);
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((value) => resolve(value), 'image/png');
      });
      if (!blob) {
        return;
      }
      const assetId = createAssetId();
      const entry: AssetEntry = {
        id: assetId,
        blob,
        canvas,
        name: asset?.name ?? 'imagen',
        mime: 'image/png'
      };
      setAssets((current) => ({ ...current, [assetId]: entry }));
      await putAsset({
        id: assetId,
        blob,
        name: entry.name,
        mime: 'image/png',
        createdAt: Date.now()
      });
      dispatch({
        type: 'apply',
        updater: (current) => ({
          ...current,
          layers: current.layers.map((item) =>
            item.id === layerId ? ({ ...item, assetId } as ImageLayer) : item
          )
        })
      });
    },
    []
  );

  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const select = useCallback((id: string | null) => dispatch({ type: 'select', id }), []);

  const resetProject = useCallback(() => {
    dispatch({ type: 'reset', project: createEmptyProject() });
    setAssets({});
    setPreviousCanvas(null);
  }, []);

  const loadProject = useCallback((nextProject: Project, nextAssets: Record<string, AssetEntry>) => {
    dispatch({ type: 'reset', project: cloneProject(nextProject) });
    setAssets(nextAssets);
    setPreviousCanvas(null);
  }, []);

  const composeFromWizard = useCallback(async (input: WizardComposition) => {
    const canvas: CanvasSpec = {
      width: DEFAULT_PANEL_WIDTH,
      height: DEFAULT_PANEL_HEIGHT,
      background: '#ffffff'
    };

    let asset: { id: string; blob: Blob; canvas: HTMLCanvasElement; name: string } | null = null;
    if (input.imageFile) {
      try {
        const blob = input.imageFile.slice(0, input.imageFile.size, input.imageFile.type);
        const decoded = await decodeImageBlob(blob);
        asset = { id: createAssetId(), blob, canvas: decoded, name: input.imageFile.name };
      } catch {
        asset = null;
      }
    }

    const composition = composePanel(
      {
        canvas,
        text: input.text,
        font: { family: input.fontFamily, weight: input.fontWeight },
        align: input.align,
        image: asset
          ? { naturalWidth: asset.canvas.width, naturalHeight: asset.canvas.height }
          : null,
        imagePlacement: input.imagePlacement
      },
      browserTextMeasurer
    );

    const layers: Layer[] = [];
    if (asset && composition.image) {
      layers.push(
        createImageLayer({
          assetId: asset.id,
          x: composition.image.x,
          y: composition.image.y,
          width: composition.image.width,
          height: composition.image.height
        })
      );
    }

    const textLayer = createTextLayer({
      x: composition.text.x,
      y: composition.text.y,
      text: input.text,
      fontFamily: input.fontFamily,
      fontSize: composition.text.fontSize,
      fontWeight: input.fontWeight,
      fill: contrastingTextColor(canvas.background),
      align: input.align,
      width: composition.text.width
    });
    layers.push(textLayer);

    dispatch({
      type: 'apply',
      updater: () => ({ version: PROJECT_VERSION, canvas, layers })
    });
    dispatch({ type: 'select', id: textLayer.id });
    setPreviousCanvas(null);

    if (asset) {
      const entry: AssetEntry = {
        id: asset.id,
        blob: asset.blob,
        canvas: asset.canvas,
        name: asset.name,
        mime: asset.blob.type
      };
      setAssets((current) => ({ ...current, [asset.id]: entry }));
      try {
        await putAsset({
          id: asset.id,
          blob: asset.blob,
          name: asset.name,
          mime: asset.blob.type,
          createdAt: Date.now()
        });
      } catch {
        // El recurso queda solo en memoria si el navegador no lo guarda.
      }
    }
  }, []);

  const selectedLayer = useMemo(() => {
    if (!state.selectedId) {
      return null;
    }
    return project.layers.find((layer) => layer.id === state.selectedId) ?? null;
  }, [project.layers, state.selectedId]);

  const actions = useMemo<ProjectActions>(
    () => ({
      addText,
      addImages,
      updateLayer,
      deleteLayer,
      moveLayer,
      setCanvasSize,
      setBackground,
      scaleLayersToCurrentSize,
      undo,
      redo,
      select,
      resetProject,
      loadProject,
      composeFromWizard,
      removeBackgroundColor
    }),
    [
      addText,
      addImages,
      updateLayer,
      deleteLayer,
      moveLayer,
      setCanvasSize,
      setBackground,
      scaleLayersToCurrentSize,
      undo,
      redo,
      select,
      resetProject,
      loadProject,
      composeFromWizard,
      removeBackgroundColor
    ]
  );

  const value = useMemo<ProjectContextValue>(
    () => ({ state, project, selectedLayer, assets, previousCanvas, actions }),
    [state, project, selectedLayer, assets, previousCanvas, actions]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

