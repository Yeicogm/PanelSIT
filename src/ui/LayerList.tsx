import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { layerLabel, type Layer } from '../model/project';

export interface LayerListProps {
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, direction: 'up' | 'down') => void;
  onDelete: (id: string) => void;
}

export function LayerList({ layers, selectedId, onSelect, onMove, onDelete }: LayerListProps) {
  const ordered = [...layers].reverse();

  return (
    <Box component="section" aria-label="Capas">
      <List dense disablePadding data-testid="layer-list">
        {ordered.map((layer) => (
          <ListItem
            key={layer.id}
            disablePadding
            data-testid="layer-row"
            secondaryAction={
              <Stack direction="row" spacing={0}>
                <Tooltip title="Subir">
                  <IconButton
                    size="small"
                    edge="start"
                    aria-label={'Subir capa ' + layerLabel(layer)}
                    onClick={() => onMove(layer.id, 'up')}
                  >
                    <KeyboardArrowUpIcon fontSize="inherit" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Bajar">
                  <IconButton
                    size="small"
                    aria-label={'Bajar capa ' + layerLabel(layer)}
                    onClick={() => onMove(layer.id, 'down')}
                  >
                    <KeyboardArrowDownIcon fontSize="inherit" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Borrar">
                  <IconButton
                    size="small"
                    edge="end"
                    aria-label={'Borrar capa ' + layerLabel(layer)}
                    onClick={() => onDelete(layer.id)}
                  >
                    <DeleteOutlinedIcon fontSize="inherit" />
                  </IconButton>
                </Tooltip>
              </Stack>
            }
          >
            <ListItemButton
              selected={layer.id === selectedId}
              onClick={() => onSelect(layer.id)}
              data-testid={'layer-item-' + layer.id}
            >
              <ListItemText
                primary={layerLabel(layer)}
                secondary={layer.type === 'text' ? 'Texto' : 'Imagen'}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      {layers.length === 0 && (
        <Box sx={{ px: 1, py: 1 }}>
          <Typography variant="caption" color="text.secondary">
            Todavia no hay capas.
          </Typography>
        </Box>
      )}
    </Box>
  );
}
