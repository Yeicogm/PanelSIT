import { useCallback, useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from 'react';
import { Layer, Rect, Stage, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useStageScale } from './useStageScale';
import { TextNode } from './TextNode';
import { ImageNode } from './ImageNode';
import type { CanvasSpec, ImageLayer, Layer as LayerModel, TextLayer } from '../model/project';
import type { AssetEntry } from '../storage/assets';
import type { Rgb } from '../model/chroma';

export interface CanvasStageProps {
  canvas: CanvasSpec;
  layers: LayerModel[];
  assets: Record<string, AssetEntry>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<TextLayer> | Partial<ImageLayer>, coalesceKey?: string) => void;
  containerRef: RefObject<HTMLDivElement | null>;
  stageRef: MutableRefObject<Konva.Stage | null>;
  pickLayerId?: string | null;
  onPickColor?: (layerId: string, color: Rgb) => void;
}

const ROTATION_SNAPS = [0, 45, 90, 135, 180, 225, 270, 315];

export function CanvasStage({
  canvas,
  layers,
  assets,
  selectedId,
  onSelect,
  onChange,
  containerRef,
  stageRef,
  pickLayerId,
  onPickColor
}: CanvasStageProps) {
  const { scale, width, height } = useStageScale(containerRef, canvas.width, canvas.height);
  const nodeRefs = useRef(new Map<string, Konva.Node>());
  const transformerRef = useRef<Konva.Transformer | null>(null);

  const registerRef = useCallback((id: string, node: Konva.Node | null) => {
    if (node) {
      nodeRefs.current.set(id, node);
    } else {
      nodeRefs.current.delete(id);
    }
  }, []);

  const selectedLayer = useMemo(
    () => layers.find((layer) => layer.id === selectedId) ?? null,
    [layers, selectedId]
  );
  const isTextSelected = selectedLayer?.type === 'text';

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) {
      return;
    }
    const node = selectedId ? nodeRefs.current.get(selectedId) : undefined;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selectedId, layers, assets]);

  const handleStagePointerDown = (event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (pickLayerId && onPickColor) {
      const currentStage = stageRef.current;
      const target = event.target;
      const pointer = currentStage?.getPointerPosition();
      const layer = layers.find((item) => item.id === target.id());
      const asset = layer && layer.type === 'image' ? assets[layer.assetId] : undefined;
      if (pointer && asset && target.name() === 'image-layer' && target.id() === pickLayerId) {
        const localX = (pointer.x - target.x()) / target.scaleX();
        const localY = (pointer.y - target.y()) / target.scaleY();
        const x = Math.floor(localX * (asset.canvas.width / target.width()));
        const y = Math.floor(localY * (asset.canvas.height / target.height()));
        const context = asset.canvas.getContext('2d');
        if (
          context &&
          x >= 0 &&
          y >= 0 &&
          x < asset.canvas.width &&
          y < asset.canvas.height
        ) {
          const data = context.getImageData(x, y, 1, 1).data;
          onPickColor(target.id(), { r: data[0], g: data[1], b: data[2] });
        }
      }
      return;
    }
    if (event.target === event.target.getStage()) {
      onSelect(null);
    }
  };

  return (
    <Stage
      ref={stageRef}
      width={width}
      height={height}
      scaleX={scale}
      scaleY={scale}
      onMouseDown={handleStagePointerDown}
      onTouchStart={handleStagePointerDown}
      style={{ display: 'block' }}
    >
      <Layer>
        <Rect
          x={0}
          y={0}
          width={canvas.width}
          height={canvas.height}
          fill={canvas.background}
          listening={false}
          perfectDrawEnabled={false}
        />
        {layers.map((layer) => {
          if (layer.type === 'text') {
            return (
              <TextNode
                key={layer.id}
                layer={layer}
                onSelect={onSelect}
                onChange={onChange}
                registerRef={registerRef}
              />
            );
          }
          const asset = assets[layer.assetId];
          if (!asset) {
            return null;
          }
          return (
            <ImageNode
              key={layer.id}
              layer={layer}
              image={asset.canvas}
              onSelect={onSelect}
              onChange={onChange}
              registerRef={registerRef}
            />
          );
        })}
      </Layer>
      <Layer>
        <Transformer
          ref={transformerRef}
          name="selection-transformer"
          rotateEnabled
          rotationSnaps={ROTATION_SNAPS}
          enabledAnchors={
            isTextSelected
              ? ['middle-left', 'middle-right']
              : ['top-left', 'top-right', 'bottom-left', 'bottom-right']
          }
          keepRatio={!isTextSelected}
          anchorSize={12}
          anchorStrokeWidth={2}
          anchorCornerRadius={2}
          padding={3}
          borderStroke="#0090b1"
          borderStrokeWidth={1.5}
          anchorStroke="#0090b1"
          anchorFill="#f4f1ea"
          rotateAnchorOffset={28}
        />
      </Layer>
    </Stage>
  );
}
