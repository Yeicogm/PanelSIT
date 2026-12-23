import { Image } from 'react-konva';
import type Konva from 'konva';
import type { ImageLayer } from '../model/project';

export interface ImageNodeProps {
  layer: ImageLayer;
  image: HTMLCanvasElement;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<ImageLayer>) => void;
  registerRef: (id: string, node: Konva.Node | null) => void;
}

export function ImageNode({ layer, image, onSelect, onChange, registerRef }: ImageNodeProps) {
  return (
    <Image
      id={layer.id}
      name="image-layer"
      ref={(node) => registerRef(layer.id, node)}
      x={layer.x}
      y={layer.y}
      rotation={layer.rotation}
      image={image}
      width={layer.width}
      height={layer.height}
      draggable
      perfectDrawEnabled={false}
      onMouseDown={() => onSelect(layer.id)}
      onTap={() => onSelect(layer.id)}
      onDragEnd={(event) => {
        const node = event.target;
        onChange(layer.id, {
          x: Math.round(node.x()),
          y: Math.round(node.y())
        });
      }}
      onTransformEnd={(event) => {
        const node = event.target;
        const nextWidth = Math.max(1, Math.round(node.width() * node.scaleX()));
        const nextHeight = Math.max(1, Math.round(node.height() * node.scaleY()));
        const nextX = Math.round(node.x());
        const nextY = Math.round(node.y());
        const nextRotation = Math.round(node.rotation());
        node.scaleX(1);
        node.scaleY(1);
        node.width(nextWidth);
        node.height(nextHeight);
        onChange(layer.id, {
          x: nextX,
          y: nextY,
          width: nextWidth,
          height: nextHeight,
          rotation: nextRotation
        });
      }}
    />
  );
}
