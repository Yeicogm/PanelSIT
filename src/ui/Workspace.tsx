import { useCallback, useEffect, useRef, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import MenuIcon from '@mui/icons-material/Menu';
import type Konva from 'konva';
import { CanvasStage } from '../canvas/CanvasStage';
import { buildExportFileName, exportStageToBlob, type ExportFormat } from '../canvas/export';
import { loadFonts } from '../fonts';
import { deserializeProjectFile, serializeProject } from '../model/serialize';
import { validateProject } from '../model/validation';
import { useProject, type ProjectActions } from '../state/context';
import { DEFAULT_FEATHER, DEFAULT_TOLERANCE, type Rgb } from '../model/chroma';
import { decodeImageBlob, type AssetEntry } from '../storage/assets';
import { createAutosave, type AutosaveController } from '../storage/autosave';
import { getAsset, isIndexedDbAvailable, loadProject, pruneAssets } from '../storage/db';
import { downloadBlob } from './download';
import { OnboardingWizard } from './OnboardingWizard';
import { SidePanel } from './SidePanel';
import { Toolbar, type AutosaveStatus } from './Toolbar';
import { CARTULINA, INK } from '../theme';

interface Notice {
  severity: 'success' | 'info' | 'warning' | 'error';
  message: string;
}

export const MAX_PROJECT_FILE_BYTES = 50 * 1024 * 1024;

const ARROW_STEPS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1]
};

export function Workspace() {
  const restoreRef = useRef<ProjectActions['loadProject'] | null>(null);
  const { project, selectedLayer, assets, actions, state, previousCanvas } = useProject();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const projectRef = useRef(project);
  const assetIdsRef = useRef<string[]>([]);
  const autosaveRef = useRef<AutosaveController | null>(null);
  const touchedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [exporting, setExporting] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle');
  const [panelOpen, setPanelOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [pickingLayerId, setPickingLayerId] = useState<string | null>(null);
  const [pickedColor, setPickedColor] = useState<{ layerId: string; color: Rgb } | null>(null);
  const [tolerance, setTolerance] = useState(DEFAULT_TOLERANCE);
  const [feather, setFeather] = useState(DEFAULT_FEATHER);
  const [bootDone, setBootDone] = useState(false);

  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    assetIdsRef.current = project.layers
      .filter((layer) => layer.type === 'image')
      .map((layer) => layer.assetId);
  }, [project.layers]);

  useEffect(() => {
    restoreRef.current = actions.loadProject;
  }, [actions.loadProject]);

  useEffect(() => {
    const markTouched = () => {
      touchedRef.current = true;
    };
    window.addEventListener('pointerdown', markTouched, true);
    return () => window.removeEventListener('pointerdown', markTouched, true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      await loadFonts();
      if (cancelled) {
        return;
      }
      setReady(true);

      if (!isIndexedDbAvailable()) {
        setAutosaveStatus('disabled');
        setNotice({
          severity: 'warning',
          message: 'Este navegador no permite guardar el proyecto automaticamente.'
        });
        if (!touchedRef.current) {
          setWizardOpen(true);
        }
        setBootDone(true);
        return;
      }

      try {
        const stored = await loadProject();
        if (cancelled) {
          return;
        }
        if (!stored) {
          if (!touchedRef.current) {
            setWizardOpen(true);
          }
          setBootDone(true);
          return;
        }
        const validation = validateProject(stored);
        if (!validation.ok) {
          setNotice({
            severity: 'warning',
            message: 'El proyecto guardado no era valido y se ha descartado.'
          });
          setBootDone(true);
          return;
        }
        const entries: Record<string, AssetEntry> = {};
        let missing = 0;
        for (const layer of stored.layers) {
          if (layer.type !== 'image' || entries[layer.assetId]) {
            continue;
          }
          const asset = await getAsset(layer.assetId);
          if (!asset) {
            missing += 1;
            continue;
          }
          try {
            entries[layer.assetId] = {
              id: asset.id,
              blob: asset.blob,
              canvas: await decodeImageBlob(asset.blob),
              name: asset.name,
              mime: asset.mime
            };
          } catch {
            missing += 1;
          }
        }
        if (cancelled) {
          return;
        }
        restoreRef.current?.(stored, entries);
        if (missing > 0) {
          setNotice({
            severity: 'warning',
            message: missing + ' imagen(es) guardadas no se pudieron recuperar.'
          });
        }
        const ids = stored.layers
          .filter((layer) => layer.type === 'image')
          .map((layer) => layer.assetId);
        void pruneAssets(ids).catch(() => undefined);
      } catch {
        setNotice({ severity: 'error', message: 'No se pudo restaurar el proyecto guardado.' });
        if (!touchedRef.current) {
          setWizardOpen(true);
        }
      } finally {
        setBootDone(true);
      }
    };

    void boot();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const controller = createAutosave({
      getProject: () => projectRef.current,
      getAssetIds: () => assetIdsRef.current,
      onError: () => setAutosaveStatus('error'),
      onSaving: () => setAutosaveStatus('saving'),
      onSaved: () => setAutosaveStatus('saved')
    });
    autosaveRef.current = controller;
    return () => controller.cancel();
  }, []);

  useEffect(() => {
    if (!ready || !bootDone) {
      return;
    }
    autosaveRef.current?.schedule();
  }, [project, ready, bootDone]);

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        Boolean(target) &&
        (target?.tagName === 'INPUT' ||
          target?.tagName === 'TEXTAREA' ||
          target?.isContentEditable === true);
      const meta = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();

      if (meta && key === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          actions.redo();
        } else {
          actions.undo();
        }
        return;
      }
      if (meta && key === 'y') {
        event.preventDefault();
        actions.redo();
        return;
      }
      if (isEditing) {
        return;
      }
      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (state.selectedId) {
          event.preventDefault();
          actions.deleteLayer(state.selectedId);
        }
        return;
      }
      if (event.key === 'Escape') {
        actions.select(null);
        return;
      }
      const delta = ARROW_STEPS[event.key];
      if (delta && selectedLayer) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        actions.updateLayer(
          selectedLayer.id,
          { x: selectedLayer.x + delta[0] * step, y: selectedLayer.y + delta[1] * step },
          'nudge-' + selectedLayer.id
        );
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actions, selectedLayer, state.selectedId]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const items = event.clipboardData?.items ?? [];
      const files: File[] = [];
      for (const item of Array.from(items)) {
        if (item.kind === 'file') {
          const file = item.getAsFile();
          if (file) {
            files.push(file);
          }
        }
      }
      if (files.length > 0) {
        event.preventDefault();
        void actions.addImages(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [actions]);

  const handleApplyColorKey = useCallback(async () => {
    if (!selectedLayer || selectedLayer.type !== 'image' || !pickedColor) {
      return;
    }
    await actions.removeBackgroundColor(selectedLayer.id, pickedColor.color, tolerance, feather);
    setNotice({ severity: 'success', message: 'Color de fondo quitado de la imagen.' });
  }, [actions, feather, pickedColor, selectedLayer, tolerance]);

  const handleAddImages = useCallback(
    async (files: File[]) => {
      const added = await actions.addImages(files);
      if (added === 0) {
        setNotice({
          severity: 'warning',
          message: 'Ninguna imagen se pudo anadir. Usa PNG, JPG, WebP o GIF.'
        });
        return;
      }
      const rejected = files.length - added;
      if (rejected > 0) {
        setNotice({
          severity: 'warning',
          message: rejected + ' archivo(s) se rechazaron por no ser imagenes compatibles.'
        });
      }
    },
    [actions]
  );

  const handleExport = useCallback(
    async (format: ExportFormat) => {
      const stage = stageRef.current;
      if (!stage || exporting) {
        return;
      }
      setExporting(true);
      try {
        const blob = await exportStageToBlob(stage, project.canvas, format);
        downloadBlob(blob, buildExportFileName(project.canvas.width, project.canvas.height, format));
        setNotice({ severity: 'success', message: 'Imagen exportada.' });
      } catch (error) {
        setNotice({
          severity: 'error',
          message: 'No se pudo exportar la imagen: ' + (error as Error).message
        });
      } finally {
        setExporting(false);
      }
    },
    [exporting, project.canvas]
  );

  const handleSaveProject = useCallback(async () => {
    try {
      const blobs = new Map<string, Blob>();
      for (const [id, entry] of Object.entries(assets)) {
        blobs.set(id, entry.blob);
      }
      const file = await serializeProject(project, blobs);
      const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
      downloadBlob(blob, 'panel-sit-proyecto.json');
      setNotice({ severity: 'success', message: 'Proyecto exportado.' });
    } catch (error) {
      setNotice({
        severity: 'error',
        message: 'No se pudo guardar el proyecto: ' + (error as Error).message
      });
    }
  }, [assets, project]);

  const handleOpenProject = useCallback(
    async (file: File) => {
      if (file.size > MAX_PROJECT_FILE_BYTES) {
        setNotice({
          severity: 'warning',
          message: 'El archivo supera los 50 MB y no se puede abrir.'
        });
        return;
      }
      try {
        const text = await file.text();
        const result = await deserializeProjectFile(text);
        const entries: Record<string, AssetEntry> = {};
        for (const [id, blob] of result.assets) {
          try {
            entries[id] = {
              id,
              blob,
              canvas: await decodeImageBlob(blob),
              name: id,
              mime: blob.type
            };
          } catch {
            // La capa que usa este recurso se omitira.
          }
        }
        actions.loadProject(result.project, entries);
        setNotice({ severity: 'success', message: 'Proyecto importado.' });
      } catch (error) {
        setNotice({
          severity: 'error',
          message: 'No se pudo abrir el archivo: ' + (error as Error).message
        });
      }
    },
    [actions]
  );

  const sidePanel = (
    <SidePanel
      canvas={project.canvas}
      layers={project.layers}
      selectedLayer={selectedLayer}
      selectedId={state.selectedId}
      canScaleLayers={previousCanvas !== null && project.layers.length > 0}
      onResize={actions.setCanvasSize}
      onBackground={actions.setBackground}
      onScaleLayers={actions.scaleLayersToCurrentSize}
      colorKey={{
        color: pickedColor && pickedColor.layerId === state.selectedId ? pickedColor.color : null,
        tolerance,
        feather,
        picking: pickingLayerId !== null && pickingLayerId === state.selectedId
      }}
      onStartPicking={(layerId) => setPickingLayerId(layerId)}
      onCancelPicking={() => setPickingLayerId(null)}
      onToleranceChange={setTolerance}
      onFeatherChange={setFeather}
      onApplyColorKey={() => void handleApplyColorKey()}
      onChangeLayer={actions.updateLayer}
      onSelectLayer={actions.select}
      onMoveLayer={actions.moveLayer}
      onDeleteLayer={actions.deleteLayer}
    />
  );

  const canvasArea = (
    <Box
      ref={containerRef}
      data-testid="canvas-container"
      sx={{
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        bgcolor: 'background.default',
        backgroundImage:
          'linear-gradient(rgba(20,24,28,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(20,24,28,.035) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
        p: 2
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
      }}
      onDrop={(event) => {
        event.preventDefault();
        const files = Array.from(event.dataTransfer.files).filter((file) =>
          file.type.startsWith('image/')
        );
        if (files.length > 0) {
          void handleAddImages(files);
        }
      }}
    >
      {ready ? (
        <>
          {pickingLayerId && (
            <Box
              sx={{
                position: 'absolute',
                top: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                zIndex: 2,
                bgcolor: 'text.primary',
                color: 'background.paper',
                px: 1.5,
                py: 0.75,
                fontSize: 12,
                letterSpacing: '.02em'
              }}
              data-testid="pick-color-hint"
            >
              Modo pipeta: haz clic en la imagen para elegir el color del fondo
            </Box>
          )}
          <Box
          sx={{
            bgcolor: CARTULINA,
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: '0 12px 30px rgba(20,24,28,.18)',
            borderRadius: 0
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 1.25,
              py: 0.6,
              borderBottom: '1px solid',
              borderColor: 'divider',
              bgcolor: 'rgba(255,255,255,.35)'
            }}
          >
            <Box
              sx={{
                width: 10,
                height: 10,
                bgcolor: project.canvas.background,
                border: '1px solid rgba(20,24,28,.3)'
              }}
            />
            <Typography
              sx={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                letterSpacing: '.08em'
              }}
            >
              PANEL {project.canvas.width}x{project.canvas.height}
            </Typography>
            <Typography
              sx={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                letterSpacing: '.08em',
                color: 'text.secondary',
                ml: 'auto'
              }}
            >
              TINTA {project.canvas.background.toUpperCase()}
            </Typography>
          </Box>
          <CanvasStage
            canvas={project.canvas}
            layers={project.layers}
            assets={assets}
            selectedId={state.selectedId}
            onSelect={actions.select}
            onChange={actions.updateLayer}
            containerRef={containerRef}
            stageRef={stageRef}
            pickLayerId={pickingLayerId}
            onPickColor={(layerId, color) => {
              setPickedColor({ layerId, color });
              setPickingLayerId(null);
            }}
          />
          </Box>
        </>
      ) : (
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={28} />
          <Typography variant="caption" sx={{ display: 'block', mt: 1 }} color="text.secondary">
            Cargando fuentes...
          </Typography>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
      <Toolbar
        canUndo={state.history.past.length > 0}
        canRedo={state.history.future.length > 0}
        exporting={exporting}
        autosaveStatus={autosaveStatus}
        onAddText={actions.addText}
        onAddImages={(files) => void handleAddImages(files)}
        onUndo={actions.undo}
        onRedo={actions.redo}
        onNewProject={() => {
          actions.resetProject();
          setWizardOpen(true);
          setNotice({ severity: 'info', message: 'Proyecto nuevo.' });
        }}
        onOpenAssistant={() => setWizardOpen(true)}
        onOpenProject={(file) => void handleOpenProject(file)}
        onSaveProject={() => void handleSaveProject()}
        onExport={(format) => void handleExport(format)}
      />
      <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
        {canvasArea}
        {!isMobile && (
          <Box
            component="aside"
            sx={{
              width: 348,
              flexShrink: 0,
              borderLeft: '1px solid',
              borderColor: 'divider',
              overflowY: 'auto',
              bgcolor: 'background.paper'
            }}
          >
            {sidePanel}
          </Box>
        )}
      </Box>
      {isMobile && (
        <Drawer anchor="bottom" open={panelOpen} onClose={() => setPanelOpen(false)}>
          <Box sx={{ maxHeight: '70vh', overflowY: 'auto', width: '100vw' }}>{sidePanel}</Box>
        </Drawer>
      )}
      {isMobile && !panelOpen && (
        <IconButton
          onClick={() => setPanelOpen(true)}
          aria-label="Mostrar panel"
          data-testid="open-panel"
          sx={{
            position: 'fixed',
            right: 16,
            bottom: 'calc(16px + env(safe-area-inset-bottom))',
            width: 48,
            height: 48,
            borderRadius: 2,
            backgroundColor: INK,
            color: CARTULINA,
            boxShadow: '0 8px 20px rgba(20,24,28,.28)',
            '&:hover': { backgroundColor: INK, filter: 'brightness(1.3)' },
            zIndex: 3
          }}
        >
          <MenuIcon sx={{ fontSize: 24 }} />
        </IconButton>
      )}
      <OnboardingWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreate={actions.composeFromWizard}
      />
      <Snackbar
        open={Boolean(notice)}
        autoHideDuration={4200}
        onClose={() => setNotice(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {notice ? (
          <Alert severity={notice.severity} variant="filled" onClose={() => setNotice(null)}>
            {notice.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </Box>
  );
}
