import { useRef, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import ImageIcon from '@mui/icons-material/Image';
import MenuIcon from '@mui/icons-material/Menu';
import RedoIcon from '@mui/icons-material/Redo';
import SaveIcon from '@mui/icons-material/Save';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import UndoIcon from '@mui/icons-material/Undo';
import type { ExportFormat } from '../canvas/export';

export type AutosaveStatus = 'idle' | 'saving' | 'saved' | 'error' | 'disabled';

export interface ToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  exporting: boolean;
  autosaveStatus: AutosaveStatus;
  onAddText: () => void;
  onAddImages: (files: File[]) => void;
  onUndo: () => void;
  onRedo: () => void;
  onNewProject: () => void;
  onOpenProject: (file: File) => void;
  onSaveProject: () => void;
  onExport: (format: ExportFormat) => void;
  onTogglePanel?: () => void;
}

const AUTOSAVE_LABELS: Record<AutosaveStatus, string> = {
  idle: 'Guardado local',
  saving: 'Guardando...',
  saved: 'Guardado',
  error: 'Sin autoguardado',
  disabled: 'Sin autoguardado'
};

export function Toolbar({
  canUndo,
  canRedo,
  exporting,
  autosaveStatus,
  onAddText,
  onAddImages,
  onUndo,
  onRedo,
  onNewProject,
  onOpenProject,
  onSaveProject,
  onExport,
  onTogglePanel
}: ToolbarProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const projectInputRef = useRef<HTMLInputElement | null>(null);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);

  return (
    <AppBar position="static" color="default" enableColorOnDark>
      <Toolbar variant="dense" sx={{ gap: 0.5 }}>
        {onTogglePanel && (
          <IconButton edge="start" aria-label="Mostrar panel" onClick={onTogglePanel}>
            <MenuIcon />
          </IconButton>
        )}
        <Typography variant="h6" sx={{ mr: 1, fontSize: 18, fontWeight: 700 }}>
          TextToImg
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexGrow: 1, overflowX: 'auto' }}>
          <Button size="small" startIcon={<TextFieldsIcon />} onClick={onAddText} data-testid="add-text">
            Texto
          </Button>
          <Button
            size="small"
            startIcon={<ImageIcon />}
            onClick={() => imageInputRef.current?.click()}
            data-testid="add-image"
          >
            Imagen
          </Button>
          <Button size="small" startIcon={<UndoIcon />} disabled={!canUndo} onClick={onUndo} data-testid="undo">
            Deshacer
          </Button>
          <Button size="small" startIcon={<RedoIcon />} disabled={!canRedo} onClick={onRedo} data-testid="redo">
            Rehacer
          </Button>
          <Button size="small" startIcon={<AddIcon />} onClick={onNewProject} data-testid="new-project">
            Nuevo
          </Button>
          <Button
            size="small"
            startIcon={<FolderOpenIcon />}
            onClick={() => projectInputRef.current?.click()}
            data-testid="open-project"
          >
            Abrir
          </Button>
          <Button size="small" startIcon={<SaveIcon />} onClick={onSaveProject} data-testid="save-project">
            Guardar
          </Button>
          <Button
            size="small"
            startIcon={<FileDownloadIcon />}
            disabled={exporting}
            aria-controls={exportAnchor ? 'export-menu' : undefined}
            aria-haspopup="true"
            onClick={(event) => setExportAnchor(event.currentTarget)}
            data-testid="export"
          >
            Exportar
          </Button>
          <Menu
            id="export-menu"
            anchorEl={exportAnchor}
            open={Boolean(exportAnchor)}
            onClose={() => setExportAnchor(null)}
          >
            <MenuItem
              onClick={() => {
                setExportAnchor(null);
                onExport('png');
              }}
              data-testid="export-png"
            >
              PNG
            </MenuItem>
            <MenuItem
              onClick={() => {
                setExportAnchor(null);
                onExport('jpeg');
              }}
              data-testid="export-jpeg"
            >
              JPG
            </MenuItem>
            <MenuItem
              onClick={() => {
                setExportAnchor(null);
                onExport('webp');
              }}
              data-testid="export-webp"
            >
              WebP
            </MenuItem>
          </Menu>
        </Stack>
        <Chip
          size="small"
          variant="outlined"
          label={AUTOSAVE_LABELS[autosaveStatus]}
          color={autosaveStatus === 'error' || autosaveStatus === 'disabled' ? 'warning' : 'default'}
          data-testid="autosave-status"
        />
        <input
          ref={imageInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          hidden
          data-testid="image-input"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) {
              onAddImages(files);
            }
            event.target.value = '';
          }}
        />
        <input
          ref={projectInputRef}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="project-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              onOpenProject(file);
            }
            event.target.value = '';
          }}
        />
        <Box sx={{ display: 'none' }}>{canUndo && canRedo ? '' : ''}</Box>
      </Toolbar>
    </AppBar>
  );
}
