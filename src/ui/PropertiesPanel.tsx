import Box from '@mui/material/Box';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { ColorField } from './ColorField';
import { NumberField } from './NumberField';
import { FONTS } from '../fonts';
import type { Align, FontWeight, ImageLayer, Layer, TextLayer } from '../model/project';

export interface PropertiesPanelProps {
  layer: Layer | null;
  canvasWidth: number;
  onChange: (id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string) => void;
}

const ALIGN_LABELS: Record<Align, string> = {
  left: 'Izquierda',
  center: 'Centro',
  right: 'Derecha'
};

export function PropertiesPanel({ layer, canvasWidth, onChange }: PropertiesPanelProps) {
  if (!layer) {
    return (
      <Box component="section" aria-label="Propiedades">
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Propiedades
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Selecciona una capa del lienzo para editarla.
        </Typography>
      </Box>
    );
  }

  if (layer.type === 'text') {
    const text = layer;
    return (
      <Box component="section" aria-label="Propiedades del texto">
        <Typography variant="subtitle2" sx={{ mb: 1 }}>
          Propiedades del texto
        </Typography>
        <Stack spacing={1.5}>
          <TextField
            label="Contenido"
            size="small"
            multiline
            minRows={2}
            value={text.text}
            onChange={(event) => onChange(text.id, { text: event.target.value }, 'text-content-' + text.id)}
            slotProps={{ htmlInput: { 'data-testid': 'text-content' } as never }}
          />
          <Select
            size="small"
            value={text.fontFamily}
            onChange={(event) => onChange(text.id, { fontFamily: String(event.target.value) })}
            displayEmpty
            inputProps={{ 'data-testid': 'text-font' } as never}
          >
            {FONTS.map((font) => (
              <MenuItem key={font.id} value={font.family} sx={{ fontFamily: font.family }}>
                {font.label}
              </MenuItem>
            ))}
          </Select>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <NumberField
              label="Tamano"
              value={text.fontSize}
              min={6}
              max={800}
              testId="text-font-size"
              onCommit={(fontSize) => onChange(text.id, { fontSize })}
            />
            <NumberField
              label="Ancho"
              value={text.width}
              min={20}
              max={Math.max(20, canvasWidth)}
              testId="text-width"
              onCommit={(width) => onChange(text.id, { width })}
            />
          </Stack>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={text.fontWeight}
            onChange={(_event, value: FontWeight | null) => {
              if (value) {
                onChange(text.id, { fontWeight: value });
              }
            }}
          >
            <ToggleButton value={400}>Normal</ToggleButton>
            <ToggleButton value={700}>Negrita</ToggleButton>
          </ToggleButtonGroup>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={text.align}
            onChange={(_event, value: Align | null) => {
              if (value) {
                onChange(text.id, { align: value });
              }
            }}
          >
            <ToggleButton value="left">{ALIGN_LABELS.left}</ToggleButton>
            <ToggleButton value="center">{ALIGN_LABELS.center}</ToggleButton>
            <ToggleButton value="right">{ALIGN_LABELS.right}</ToggleButton>
          </ToggleButtonGroup>
          <ColorField
            label="Color del texto"
            value={text.fill}
            testId="text-color"
            onChange={(fill) => onChange(text.id, { fill })}
          />
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <NumberField
              label="X"
              value={text.x}
              testId="layer-x"
              onCommit={(x) => onChange(text.id, { x })}
            />
            <NumberField
              label="Y"
              value={text.y}
              testId="layer-y"
              onCommit={(y) => onChange(text.id, { y })}
            />
          </Stack>
          <NumberField
            label="Rotacion"
            value={text.rotation}
            min={-360}
            max={360}
            testId="text-rotation"
            onCommit={(rotation) => onChange(text.id, { rotation })}
          />
        </Stack>
      </Box>
    );
  }

  const image = layer;
  return (
    <Box component="section" aria-label="Propiedades de la imagen">
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Propiedades de la imagen
      </Typography>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <NumberField
            label="Ancho"
            value={image.width}
            min={1}
            max={4096}
            testId="image-width"
            onCommit={(width) =>
              onChange(image.id, {
                width,
                height: Math.max(1, Math.round((width * image.height) / image.width))
              })
            }
          />
          <NumberField
            label="Alto"
            value={image.height}
            min={1}
            max={4096}
            testId="image-height"
            onCommit={(height) =>
              onChange(image.id, {
                height,
                width: Math.max(1, Math.round((height * image.width) / image.height))
              })
            }
          />
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <NumberField
            label="X"
            value={image.x}
            testId="layer-x"
            onCommit={(x) => onChange(image.id, { x })}
          />
          <NumberField
            label="Y"
            value={image.y}
            testId="layer-y"
            onCommit={(y) => onChange(image.id, { y })}
          />
        </Stack>
        <NumberField
          label="Rotacion"
          value={image.rotation}
          min={-360}
          max={360}
          testId="image-rotation"
          onCommit={(rotation) => onChange(image.id, { rotation })}
        />
      </Stack>
    </Box>
  );
}
