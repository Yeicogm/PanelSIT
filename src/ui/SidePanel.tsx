import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import { LayerList } from './LayerList';
import { PropertiesPanel } from './PropertiesPanel';
import { SizePanel } from './SizePanel';
import type { CanvasSpec, ImageLayer, Layer, TextLayer } from '../model/project';
import type { ColorKeyControls } from './PropertiesPanel';

export interface SidePanelProps {
  canvas: CanvasSpec;
  layers: Layer[];
  selectedLayer: Layer | null;
  selectedId: string | null;
  canScaleLayers: boolean;
  onResize: (width: number, height: number) => void;
  onBackground: (color: string) => void;
  onScaleLayers: () => void;
  colorKey: ColorKeyControls;
  onStartPicking: (layerId: string) => void;
  onCancelPicking: () => void;
  onToleranceChange: (value: number) => void;
  onFeatherChange: (value: number) => void;
  onApplyColorKey: () => void;
  onChangeLayer: (id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string) => void;
  onSelectLayer: (id: string) => void;
  onMoveLayer: (id: string, direction: 'up' | 'down') => void;
  onDeleteLayer: (id: string) => void;
}

export function SidePanel({
  canvas,
  layers,
  selectedLayer,
  selectedId,
  canScaleLayers,
  onResize,
  onBackground,
  onScaleLayers,
  colorKey,
  onStartPicking,
  onCancelPicking,
  onToleranceChange,
  onFeatherChange,
  onApplyColorKey,
  onChangeLayer,
  onSelectLayer,
  onMoveLayer,
  onDeleteLayer
}: SidePanelProps) {
  return (
    <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
      <SizePanel
        canvas={canvas}
        canScaleLayers={canScaleLayers}
        onResize={onResize}
        onBackground={onBackground}
        onScaleLayers={onScaleLayers}
      />
      <Divider />
      <PropertiesPanel
        layer={selectedLayer}
        canvasWidth={canvas.width}
        colorKey={colorKey}
        onStartPicking={onStartPicking}
        onCancelPicking={onCancelPicking}
        onToleranceChange={onToleranceChange}
        onFeatherChange={onFeatherChange}
        onApplyColorKey={onApplyColorKey}
        onChange={onChangeLayer}
      />
      <Divider />
      <Stack spacing={1}>
        <LayerList
          layers={layers}
          selectedId={selectedId}
          onSelect={onSelectLayer}
          onMove={onMoveLayer}
          onDelete={onDeleteLayer}
        />
      </Stack>
    </Box>
  );
}
