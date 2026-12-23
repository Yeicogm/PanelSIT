import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { ColorField } from './ColorField';
import { NumberField } from './NumberField';
import { SheetTitle } from './SheetTitle';
import { FONTS } from '../fonts';
import type { Align, FontWeight, ImageLayer, Layer, TextLayer } from '../model/project';
import { rgbToHex, type Rgb } from '../model/chroma';
import ColorizeIcon from '@mui/icons-material/Colorize';
import { ENTITY_INKS } from '../theme';

export interface ColorKeyControls {
  color: Rgb | null;
  tolerance: number;
  feather: number;
  picking: boolean;
}

export interface PropertiesPanelProps {
  layer: Layer | null;
  canvasWidth: number;
  colorKey: ColorKeyControls;
  onStartPicking: (layerId: string) => void;
  onCancelPicking: () => void;
  onToleranceChange: (value: number) => void;
  onFeatherChange: (value: number) => void;
  onApplyColorKey: () => void;
  onChange: (id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string) => void;
}

const toggleSx = {
  borderRadius: 0,
  border: '1px solid',
  borderColor: 'divider',
  fontSize: 11,
  fontWeight: 500,
  padding: '4px 10px',
  color: 'text.secondary',
  '&.Mui-selected': {
    backgroundColor: 'primary.main',
    color: 'primary.contrastText',
    '&:hover': { backgroundColor: 'primary.main' }
  }
};

export function PropertiesPanel({
  layer,
  canvasWidth,
  colorKey,
  onStartPicking,
  onCancelPicking,
  onToleranceChange,
  onFeatherChange,
  onApplyColorKey,
  onChange
}: PropertiesPanelProps) {
  if (!layer) {
    return (
      <Box component="section" aria-label="Propiedades">
        <SheetTitle>Propiedades</SheetTitle>
        <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
          Selecciona una capa del panel para editarla.
        </Typography>
      </Box>
    );
  }

  if (layer.type === 'text') {
    const text = layer;
    return (
      <Box component="section" aria-label="Propiedades del texto">
        <SheetTitle code={text.fontSize + ' px'}>Propiedades del texto</SheetTitle>
        <Stack spacing={1.5}>
          <TextField
            label="Contenido"
            size="small"
            multiline
            minRows={2}
            value={text.text}
            onChange={(event) => onChange(text.id, { text: event.target.value }, 'text-content-' + text.id)}
            slotProps={{ htmlInput: { 'data-testid': 'text-content' } as never }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 0 } }}
          />
          <Box>
            <Typography
              sx={{
                fontSize: 11,
                letterSpacing: '.14em',
                textTransform: 'uppercase',
                color: 'text.secondary',
                mb: 0.5
              }}
            >
              Fuente
            </Typography>
            <Select
              size="small"
              value={text.fontFamily}
              onChange={(event) => onChange(text.id, { fontFamily: String(event.target.value) })}
              displayEmpty
              sx={{ borderRadius: 0, fontSize: 13 }}
            >
              {FONTS.map((font) => (
                <MenuItem key={font.id} value={font.family} sx={{ fontFamily: font.family, fontSize: 14 }}>
                  {font.label}
                </MenuItem>
              ))}
            </Select>
          </Box>
          <Stack direction="row" spacing={2}>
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
          <Stack direction="row" spacing={2}>
            <NumberField
              label="X"
              value={text.x}
              min={-4096}
              max={8192}
              testId="layer-x"
              onCommit={(x) => onChange(text.id, { x })}
            />
            <NumberField
              label="Y"
              value={text.y}
              min={-4096}
              max={8192}
              testId="layer-y"
              onCommit={(y) => onChange(text.id, { y })}
            />
          </Stack>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={text.fontWeight}
            onChange={(_event, value: FontWeight | null) => {
              if (value) {
                onChange(text.id, { fontWeight: value });
              }
            }}
            sx={{ '& .MuiToggleButtonGroup-grouped': toggleSx }}
          >
            <ToggleButton value={400}>Normal</ToggleButton>
            <ToggleButton value={700}>Negrita</ToggleButton>
          </ToggleButtonGroup>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={text.align}
            onChange={(_event, value: Align | null) => {
              if (value) {
                onChange(text.id, { align: value });
              }
            }}
            sx={{ '& .MuiToggleButtonGroup-grouped': toggleSx }}
          >
            <ToggleButton value="left">Izquierda</ToggleButton>
            <ToggleButton value="center">Centro</ToggleButton>
            <ToggleButton value="right">Derecha</ToggleButton>
          </ToggleButtonGroup>
          <ColorField
            label="Color del texto"
            value={text.fill}
            swatches={ENTITY_INKS}
            testId="text-color"
            onChange={(fill) => onChange(text.id, { fill })}
          />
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
      <SheetTitle code={image.width + ' x ' + image.height}>Propiedades de la imagen</SheetTitle>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={2}>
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
        <Stack direction="row" spacing={2}>
          <NumberField
            label="X"
            value={image.x}
            min={-4096}
            max={8192}
            testId="layer-x"
            onCommit={(x) => onChange(image.id, { x })}
          />
          <NumberField
            label="Y"
            value={image.y}
            min={-4096}
            max={8192}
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
      <Box sx={{ mt: 2, pt: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
        <SheetTitle code={colorKey.color ? rgbToHex(colorKey.color) : undefined}>
          Quitar color de fondo
        </SheetTitle>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<ColorizeIcon sx={{ fontSize: 16 }} />}
              onClick={
                colorKey.picking ? onCancelPicking : () => onStartPicking(image.id)
              }
              data-testid="pick-background-color"
              sx={{ borderRadius: 0 }}
            >
              {colorKey.picking ? 'Cancelar' : 'Elegir color en la imagen'}
            </Button>
            {colorKey.color && (
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
                <Box
                  sx={{
                    width: 20,
                    height: 20,
                    bgcolor: rgbToHex(colorKey.color),
                    border: '1px solid rgba(20,24,28,.35)'
                  }}
                />
                <Typography sx={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 12 }}>
                  {rgbToHex(colorKey.color)}
                </Typography>
              </Stack>
            )}
          </Stack>
          {colorKey.picking && (
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Haz clic en la imagen para elegir el color que se volvera transparente.
            </Typography>
          )}
          <Stack direction="row" spacing={2}>
            <NumberField
              label="Tolerancia"
              value={colorKey.tolerance}
              min={0}
              max={255}
              testId="color-key-tolerance"
              onCommit={onToleranceChange}
            />
            <NumberField
              label="Suavizado"
              value={colorKey.feather}
              min={0}
              max={255}
              testId="color-key-feather"
              onCommit={onFeatherChange}
            />
          </Stack>
          <Button
            size="small"
            variant="outlined"
            disabled={!colorKey.color}
            onClick={onApplyColorKey}
            data-testid="apply-color-key"
            sx={{ borderRadius: 0, alignSelf: 'flex-start' }}
          >
            Quitar color de fondo
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
