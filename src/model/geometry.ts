import type { CanvasSpec, Layer } from './project';

export interface Size {
  width: number;
  height: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function fitWithin(
  naturalWidth: number,
  naturalHeight: number,
  maxWidth: number,
  maxHeight: number
): Size {
  if (naturalWidth <= 0 || naturalHeight <= 0) {
    return { width: 0, height: 0 };
  }
  const scale = Math.min(maxWidth / naturalWidth, maxHeight / naturalHeight, 1);
  return {
    width: Math.max(1, Math.round(naturalWidth * scale)),
    height: Math.max(1, Math.round(naturalHeight * scale))
  };
}

export const INITIAL_IMAGE_RATIO = 0.6;

export function initialImagePlacement(
  naturalWidth: number,
  naturalHeight: number,
  canvas: CanvasSpec
): { x: number; y: number; width: number; height: number } {
  const size = fitWithin(
    naturalWidth,
    naturalHeight,
    canvas.width * INITIAL_IMAGE_RATIO,
    canvas.height * INITIAL_IMAGE_RATIO
  );
  return {
    x: Math.round((canvas.width - size.width) / 2),
    y: Math.round((canvas.height - size.height) / 2),
    width: size.width,
    height: size.height
  };
}

export function scaleLayersToCanvas(layers: Layer[], from: CanvasSpec, to: CanvasSpec): Layer[] {
  const scale = Math.min(to.width / from.width, to.height / from.height);
  return layers.map((layer) => {
    const sourceWidth = layer.width;
    const sourceHeight = layer.type === 'image' ? layer.height : 0;
    const centerX = layer.x + sourceWidth / 2;
    const centerY = layer.y + sourceHeight / 2;
    const nextCenterX = to.width / 2 + (centerX - from.width / 2) * scale;
    const nextCenterY = to.height / 2 + (centerY - from.height / 2) * scale;
    const nextWidth = Math.max(1, Math.round(sourceWidth * scale));
    const nextX = Math.round(nextCenterX - nextWidth / 2);
    if (layer.type === 'text') {
      const nextY = Math.round(nextCenterY);
      return {
        ...layer,
        x: nextX,
        y: nextY,
        width: nextWidth,
        fontSize: Math.max(1, Math.round(layer.fontSize * scale))
      };
    }
    const nextHeight = Math.max(1, Math.round(sourceHeight * scale));
    const nextY = Math.round(nextCenterY - nextHeight / 2);
    return { ...layer, x: nextX, y: nextY, width: nextWidth, height: nextHeight };
  });
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((char) => char + char)
          .join('')
      : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) {
    return { r: 0, g: 0, b: 0 };
  }
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (raw: number) => {
    const value = raw / 255;
    return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastingTextColor(background: string): string {
  return relativeLuminance(background) > 0.4 ? '#000000' : '#ffffff';
}
