import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import { SheetTitle } from './SheetTitle';
import { layerLabel, type Layer } from '../model/project';
import { HAIRLINE, TEAL } from '../theme';

export interface LayerListProps {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
}

function layerInks(layer: Layer): string[] {
  if (layer.type === 'text') {
    return [layer.fill, HAIRLINE, HAIRLINE];
  }
  return [TEAL, '#14181c', HAIRLINE];
}

export function LayerList({ layers, selectedId, onSelect, onMove, onDelete }: LayerListProps) {
  const ordered = [...layers].reverse();

  return (
    <Box component="section" aria-label="Capas">
      <SheetTitle code={String(layers.length).padStart(2, '0')}>Capas</SheetTitle>
      {layers.length === 0 ? (
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          Todavia no hay capas.
        </Typography>
      ) : (
        <Stack spacing={0} data-testid="layer-list">
          {ordered.map((layer) => {
            const active = layer.id === selectedId;
            const inks = layerInks(layer);
            return (
              <Box
                key={layer.id}
                data-testid="layer-row"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  py: 0.75,
                  borderBottom: '1px solid',
                  borderColor: 'divider'
                }}
              >
                <Box
                  component="button"
                  type="button"
                  onClick={() => onSelect(layer.id)}
                  data-testid={'layer-item-' + layer.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    flex: 1,
                    minWidth: 0,
                    p: 0,
                    border: 0,
                    background: 'none',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
                    {inks.map((ink, index) => (
                      <Box
                        key={index}
                        sx={{
                          width: 6,
                          height: 18,
                          backgroundColor: ink,
                          opacity: active ? 1 : 0.45,
                          outline: active && index === 0 ? '1px solid rgba(20,24,28,.45)' : 'none'
                        }}
                      />
                    ))}
                  </Stack>
                  <Typography
                    sx={{
                      fontSize: 12,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: active ? 'text.primary' : 'text.secondary',
                      fontWeight: active ? 600 : 400
                    }}
                  >
                    {layerLabel(layer)}
                  </Typography>
                </Box>
                <Typography
                  sx={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: 11,
                    color: active ? 'text.primary' : 'text.secondary',
                    opacity: active ? 1 : 0.6,
                    flexShrink: 0
                  }}
                >
                  {layer.type === 'text' ? layer.fontSize + 'px' : layer.width + 'x' + layer.height}
                </Typography>
                <Stack direction="row" spacing={0} sx={{ flexShrink: 0 }}>
                  <Tooltip title="Subir">
                    <IconButton
                      size="small"
                      aria-label={'Subir capa ' + layerLabel(layer)}
                      onClick={() => onMove(layer.id, 'up')}
                      sx={{ p: 0.25 }}
                    >
                      <KeyboardArrowUpIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Bajar">
                    <IconButton
                      size="small"
                      aria-label={'Bajar capa ' + layerLabel(layer)}
                      onClick={() => onMove(layer.id, 'down')}
                      sx={{ p: 0.25 }}
                    >
                      <KeyboardArrowDownIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Borrar">
                    <IconButton
                      size="small"
                      aria-label={'Borrar capa ' + layerLabel(layer)}
                      onClick={() => onDelete(layer.id)}
                      sx={{ p: 0.25 }}
                    >
                      <DeleteOutlinedIcon fontSize="inherit" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
