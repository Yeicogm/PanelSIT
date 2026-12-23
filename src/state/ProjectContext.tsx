import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode
} from 'react';
import {
  cloneProject,
  createEmptyProject,
  createImageLayer,
  createTextLayer,
  nextLayerId,
  type CanvasSpec,
  type ImageLayer,
  type Layer,
  type Project,
  type TextLayer
} from '../model/project';
import { contrastingTextColor, initialImagePlacement, scaleLayersToCanvas } from '../model/geometry';
import { createAssetId, decodeImageBlob, isAcceptedImageType, type AssetEntry } from '../storage/assets';
import { deleteAsset, putAsset } from '../storage/db';
import { appReducer, createInitialState, type AppState } from './projectReducer';

export interface ProjectActions {
  addText(): void;
  addImages(files: File[]): Promise<number>;
  updateLayer(id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string): void;
  deleteLayer(id: string): void;
  moveLayer(id: string, direction: 'up' | 'down'): void;
  setCanvasSize(width: number, height: number): void;
  setBackground(background: string): void;
  scaleLayersToCurrentSize(): void;
  undo(): void;
  redo(): void;
  select(id: string | null): void;
  resetProject(): void;
  loadProject(project: Project, assets: Record<string, AssetEntry>): void;
}

export interface ProjectContextValue {
  state: AppState;
  project: Project;
  selectedLayer: Layer | null;
  assets: Record<string, AssetEntry>;
  previousCanvas: CanvasSpec | null;
  actions: ProjectActions;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, undefined, () => createInitialState(createEmptyProject()));
  const [assets, setAssets] = useState<Record<string, AssetEntry>>({});
  const [previousCanvas, setPreviousCanvas] = useState<CanvasSpec | null>(null);
  const projectRef = useRef<Project>(state.history.present);

  useEffect(() => {
    projectRef.current = state.history.present;
  }, [state.history.present]);

  const project = state.history.present;

  const addText = useCallback(() => {
    const id = nextLayerId();
    dispatch({
      type: 'apply',
      updater: (current) => {
        const layer = createTextLayer({
          id,
          x: Math.round(current.canvas.width / 2 - 100),
          y: Math.round(current.canvas.height / 2 - 32),
          width: Math.max(120, Math.min(800, current.canvas.width - 40)),
          fontSize: Math.max(12, Math.round(current.canvas.height / 16)),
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
      loadProject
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
      loadProject
    ]
  );

  const value = useMemo<ProjectContextValue>(
    () => ({ state, project, selectedLayer, assets, previousCanvas, actions }),
    [state, project, selectedLayer, assets, previousCanvas, actions]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject(): ProjectContextValue {
  const value = useContext(ProjectContext);
  if (!value) {
    throw new Error('useProject debe usarse dentro de ProjectProvider');
  }
  return value;
}
