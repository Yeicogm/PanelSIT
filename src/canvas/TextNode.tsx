import { Text } from 'react-konva';
import type Konva from 'konva';
import type { TextLayer } from '../model/project';

export interface TextNodeProps {
  layer: TextLayer;
  onSelect: (id: string) => void;
  onChange: (id: string, patch: Partial<TextLayer>, coalesceKey?: string) => void;
  registerRef: (id: string, node: Konva.Node | null) => void;
}

export const TEXT_LINE_HEIGHT = 1.25;

export function TextNode({ layer, onSelect, onChange, registerRef }: TextNodeProps) {
  return (
    <Text
      ref={(node) => registerRef(layer.id, node)}
      x={layer.x}
      y={layer.y}
      rotation={layer.rotation}
      text={layer.text}
      fontFamily={layer.fontFamily}
      fontSize={layer.fontSize}
      fontStyle={layer.fontWeight === 700 ? 'bold' : 'normal'}
      fill={layer.fill}
      align={layer.align}
      width={layer.width}
      lineHeight={TEXT_LINE_HEIGHT}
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
        const nextWidth = Math.max(20, Math.round(node.width() * node.scaleX()));
        const nextX = Math.round(node.x());
        const nextY = Math.round(node.y());
        const nextRotation = Math.round(node.rotation());
        node.scaleX(1);
        node.scaleY(1);
        node.width(nextWidth);
        onChange(layer.id, {
          x: nextX,
          y: nextY,
          width: nextWidth,
          rotation: nextRotation
        });
      }}
    />
  );
}
