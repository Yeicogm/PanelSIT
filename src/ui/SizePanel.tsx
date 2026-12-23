import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ColorField } from './ColorField';
import { NumberField } from './NumberField';
import { SheetTitle } from './SheetTitle';
import {
  MAX_CANVAS_SIZE,
  MIN_CANVAS_SIZE,
  SIZE_PRESETS,
  isLargeCanvas,
  validateCanvasSize
} from '../model/presets';
import type { CanvasSpec } from '../model/project';
import { ENTITY_INKS, INK, TEAL_TEXT } from '../theme';

export interface SizePanelProps {
  canvas: CanvasSpec;
  canScaleLayers: boolean;
  onResize: (width: number, height: number) => void;
  onBackground: (color: string) => void;
  onScaleLayers: () => void;
}

export function SizePanel({
  canvas,
  canScaleLayers,
  onResize,
  onBackground,
  onScaleLayers
}: SizePanelProps) {
  const validation = validateCanvasSize(canvas.width, canvas.height);
  const large = isLargeCanvas(canvas.width, canvas.height);

  return (
    <Box component="section" aria-label="Panel">
      <SheetTitle code={canvas.width + ' x ' + canvas.height}>Tamano del panel</SheetTitle>
      <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', rowGap: 0.5, mb: 1.5 }}>
        {SIZE_PRESETS.map((preset) => {
          const active = preset.width === canvas.width && preset.height === canvas.height;
          return (
            <Box
              key={preset.id}
              component="button"
              type="button"
              onClick={() => onResize(preset.width, preset.height)}
              data-testid={'preset-' + preset.id}
              sx={{
                fontFamily: "'IBM Plex Mono', monospace",
                fontSize: 11,
                letterSpacing: '.04em',
                px: 1,
                py: 0.5,
                cursor: 'pointer',
                borderRadius: 0,
                border: '1px solid',
                borderColor: active ? 'transparent' : 'divider',
                backgroundColor: active ? 'text.primary' : 'transparent',
                color: active ? 'background.paper' : 'text.secondary',
                '&:hover': { color: 'text.primary', borderColor: 'divider' }
              }}
            >
              {preset.label}
            </Box>
          );
        })}
      </Stack>
      <Stack direction="row" spacing={2} sx={{ mb: 1.5 }}>
        <NumberField
          label="Ancho"
          value={canvas.width}
          min={MIN_CANVAS_SIZE}
          max={MAX_CANVAS_SIZE}
          testId="canvas-width"
          onCommit={(width) => onResize(width, canvas.height)}
        />
        <NumberField
          label="Alto"
          value={canvas.height}
          min={MIN_CANVAS_SIZE}
          max={MAX_CANVAS_SIZE}
          testId="canvas-height"
          onCommit={(height) => onResize(canvas.width, height)}
        />
      </Stack>
      {!validation.ok && (
        <Typography variant="caption" color="error" sx={{ display: 'block', mb: 1 }}>
          {validation.error}
        </Typography>
      )}
      {large && (
        <Typography variant="caption" sx={{ display: 'block', mb: 1, color: 'text.secondary' }}>
          Los paneles de mas de 3000 px por lado consumen mucha memoria.
        </Typography>
      )}
      <ColorField
        label="Fondo"
        value={canvas.background}
        swatches={ENTITY_INKS}
        testId="background"
        onChange={onBackground}
      />
      <Button
        variant="text"
        size="small"
        disabled={!canScaleLayers}
        onClick={onScaleLayers}
        data-testid="scale-layers"
        sx={{
          mt: 1.5,
          px: 0,
          fontSize: 12,
          color: TEAL_TEXT,
          textDecoration: 'underline',
          textUnderlineOffset: 3,
          '&:hover': { color: INK }
        }}
      >
        Escalar capas al nuevo tamano
      </Button>
    </Box>
  );
}
