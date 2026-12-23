import type { FontSpec, TextMeasurer } from '../model/composition';

let context: CanvasRenderingContext2D | null = null;

function getContext(): CanvasRenderingContext2D | null {
  if (context) {
    return context;
  }
  if (typeof document === 'undefined') {
    return null;
  }
  const canvas = document.createElement('canvas');
  const created = canvas.getContext('2d');
  if (!created) {
    return null;
  }
  context = created;
  return context;
}

export function measureTextWidth(text: string, fontSize: number, font: FontSpec): number {
  const ctx = getContext();
  if (!ctx) {
    return text.length * fontSize * 0.5;
  }
  ctx.font = font.weight + ' ' + fontSize + 'px "' + font.family + '", sans-serif';
  return ctx.measureText(text).width;
}

export const browserTextMeasurer: TextMeasurer = {
  width: measureTextWidth
};
