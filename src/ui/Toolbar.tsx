import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import ImageIcon from '@mui/icons-material/Image';
import MenuIcon from '@mui/icons-material/Menu';
import RedoIcon from '@mui/icons-material/Redo';
import SaveIcon from '@mui/icons-material/Save';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import UndoIcon from '@mui/icons-material/Undo';
import type { ExportFormat } from '../canvas/export';
import { CARTULINA, INK, TEAL } from '../theme';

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
  onOpenAssistant?: () => void;
  onTogglePanel?: () => void;
}

const AUTOSAVE_LABELS: Record<AutosaveStatus, string> = {
  idle: 'Guardado local',
  saving: 'Guardando',
  saved: 'Guardado',
  error: 'Sin autoguardado',
  disabled: 'Sin autoguardado'
};

const ESCUDO = import.meta.env.BASE_URL + 'img/escudo-marbella.png';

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
  onOpenAssistant,
  onTogglePanel
}: ToolbarProps) {
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const projectInputRef = useRef<HTMLInputElement | null>(null);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);

  const tool = {
    color: 'inherit',
    borderRadius: 0,
    padding: '6px 12px',
    fontSize: 12,
    fontWeight: 500,
    '&:hover': { backgroundColor: 'rgba(244,241,234,.1)' },
    '&.Mui-disabled': { color: 'rgba(244,241,234,.28)' }
  };

  return (
    <Box
      component="header"
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        minHeight: 52,
        px: 1.5,
        backgroundColor: INK,
        color: CARTULINA,
        borderBottom: '1px solid rgba(244,241,234,.12)'
      }}
    >
      {onTogglePanel && (
        <Button onClick={onTogglePanel} aria-label="Mostrar panel" sx={{ ...tool, minWidth: 0, px: 1 }}>
          <MenuIcon fontSize="small" />
        </Button>
      )}
      <Box
        component="img"
        src={ESCUDO}
        alt="Escudo de Marbella"
        sx={{ width: 26, height: 26, mr: 1, display: 'block' }}
      />
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '.16em',
          mr: 2,
          whiteSpace: 'nowrap'
        }}
      >
        PANEL <Box component="span" sx={{ color: TEAL }}>SIT</Box>
      </Typography>
      <Stack direction="row" spacing={0} sx={{ overflowX: 'auto' }}>
        <Button
          color="inherit"
          startIcon={<TextFieldsIcon sx={{ fontSize: 18 }} />}
          onClick={onAddText}
          data-testid="add-text"
          sx={tool}
        >
          Texto
        </Button>
        <Button
          color="inherit"
          startIcon={<ImageIcon sx={{ fontSize: 18 }} />}
          onClick={() => imageInputRef.current?.click()}
          data-testid="add-image"
          sx={tool}
        >
          Imagen
        </Button>
        {onOpenAssistant && (
          <Button
            color="inherit"
            startIcon={<AutoAwesomeIcon sx={{ fontSize: 18 }} />}
            onClick={onOpenAssistant}
            data-testid="open-assistant"
            sx={tool}
          >
            Asistente
          </Button>
        )}
        <Button
          color="inherit"
          startIcon={<UndoIcon sx={{ fontSize: 18 }} />}
          disabled={!canUndo}
          onClick={onUndo}
          data-testid="undo"
          sx={tool}
        >
          Deshacer
        </Button>
        <Button
          color="inherit"
          startIcon={<RedoIcon sx={{ fontSize: 18 }} />}
          disabled={!canRedo}
          onClick={onRedo}
          data-testid="redo"
          sx={tool}
        >
          Rehacer
        </Button>
        <Button
          color="inherit"
          startIcon={<AddIcon sx={{ fontSize: 18 }} />}
          onClick={onNewProject}
          data-testid="new-project"
          sx={tool}
        >
          Nuevo
        </Button>
        <Button
          color="inherit"
          startIcon={<FolderOpenIcon sx={{ fontSize: 18 }} />}
          onClick={() => projectInputRef.current?.click()}
          data-testid="open-project"
          sx={tool}
        >
          Abrir
        </Button>
        <Button
          color="inherit"
          startIcon={<SaveIcon sx={{ fontSize: 18 }} />}
          onClick={onSaveProject}
          data-testid="save-project"
          sx={tool}
        >
          Guardar
        </Button>
      </Stack>
      <Box sx={{ flex: 1 }} />
      <Typography
        sx={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: 11,
          letterSpacing: '.06em',
          color: autosaveStatus === 'error' || autosaveStatus === 'disabled' ? '#e0a08f' : '#9a9484',
          mr: 1.5,
          whiteSpace: 'nowrap'
        }}
        data-testid="autosave-status"
      >
        {AUTOSAVE_LABELS[autosaveStatus]}
      </Typography>
      <Button
        color="inherit"
        startIcon={<FileDownloadIcon sx={{ fontSize: 18 }} />}
        disabled={exporting}
        aria-controls={exportAnchor ? 'export-menu' : undefined}
        aria-haspopup="true"
        onClick={(event) => setExportAnchor(event.currentTarget)}
        data-testid="export"
        sx={{
          ...tool,
          backgroundColor: TEAL,
          color: INK,
          fontWeight: 600,
          '&:hover': { backgroundColor: TEAL, filter: 'brightness(1.08)' },
          '&.Mui-disabled': { backgroundColor: 'rgba(244,241,234,.12)', color: 'rgba(244,241,234,.4)' }
        }}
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
    </Box>
  );
}
