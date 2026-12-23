export interface SizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const SIZE_PRESETS: SizePreset[] = [
  { id: 'web-1920', label: 'Web 1920x1080', width: 1920, height: 1080 },
  { id: 'hd-1280', label: 'HD 1280x720', width: 1280, height: 720 },
  { id: 'og-1200', label: 'OG 1200x628', width: 1200, height: 628 },
  { id: 'square-1080', label: 'Cuadrado 1080x1080', width: 1080, height: 1080 },
  { id: 'story-1080', label: 'Historia 1080x1920', width: 1080, height: 1920 },
  { id: 'banner-1500', label: 'Banner 1500x500', width: 1500, height: 500 }
];

export const MIN_CANVAS_SIZE = 16;
export const MAX_CANVAS_SIZE = 4096;
export const LARGE_CANVAS_SIZE = 3000;

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

export function isValidCanvasSize(width: number, height: number): boolean {
  return (
    Number.isInteger(width) &&
    Number.isInteger(height) &&
    width >= MIN_CANVAS_SIZE &&
    width <= MAX_CANVAS_SIZE &&
    height >= MIN_CANVAS_SIZE &&
    height <= MAX_CANVAS_SIZE
  );
}

export function validateCanvasSize(width: number, height: number): ValidationResult {
  if (!Number.isInteger(width) || !Number.isInteger(height)) {
    return { ok: false, error: 'El ancho y el alto deben ser numeros enteros' };
  }
  if (
    width < MIN_CANVAS_SIZE ||
    width > MAX_CANVAS_SIZE ||
    height < MIN_CANVAS_SIZE ||
    height > MAX_CANVAS_SIZE
  ) {
    return {
      ok: false,
      error:
        'El lienzo debe medir entre ' +
        MIN_CANVAS_SIZE +
        ' y ' +
        MAX_CANVAS_SIZE +
        ' px por lado'
    };
  }
  return { ok: true };
}

export function isLargeCanvas(width: number, height: number): boolean {
  return width > LARGE_CANVAS_SIZE || height > LARGE_CANVAS_SIZE;
}
