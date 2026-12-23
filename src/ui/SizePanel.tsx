import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { ColorField } from './ColorField';
import { NumberField } from './NumberField';
import {
  MAX_CANVAS_SIZE,
  MIN_CANVAS_SIZE,
  SIZE_PRESETS,
  isLargeCanvas,
  validateCanvasSize
} from '../model/presets';
import type { CanvasSpec } from '../model/project';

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
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        Tamano del panel
      </Typography>
      <Stack spacing={1.5}>
        <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: 'wrap' }}>
          {SIZE_PRESETS.map((preset) => (
            <Chip
              key={preset.id}
              label={preset.label}
              size="small"
              variant={preset.width === canvas.width && preset.height === canvas.height ? 'filled' : 'outlined'}
              onClick={() => onResize(preset.width, preset.height)}
              data-testid={'preset-' + preset.id}
            />
          ))}
        </Stack>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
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
          <Typography variant="caption" color="error">
            {validation.error}
          </Typography>
        )}
        {large && (
          <Typography variant="caption" color="warning.main">
            Los lienzos de mas de 3000 px por lado consumen mucha memoria.
          </Typography>
        )}
        <ColorField label="Fondo" value={canvas.background} testId="background" onChange={onBackground} />
        <Button
          variant="outlined"
          size="small"
          disabled={!canScaleLayers}
          onClick={onScaleLayers}
          data-testid="scale-layers"
        >
          Escalar capas al nuevo tamano
        </Button>
      </Stack>
    </Box>
  );
}
