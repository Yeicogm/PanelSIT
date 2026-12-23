export interface SizePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const PANEL_PRESET: SizePreset = {
  id: 'panel-512',
  label: 'PANEL 512x384',
  width: 512,
  height: 384
};

export const SIZE_PRESETS: SizePreset[] = [
  PANEL_PRESET,
  { id: 'panel-hd', label: 'PANEL HD 1024x768', width: 1024, height: 768 },
  { id: 'panel-16-9', label: 'PANEL 16:9 1280x720', width: 1280, height: 720 },
  { id: 'panel-vertical', label: 'PANEL vertical 384x512', width: 384, height: 512 },
  { id: 'panel-1920', label: 'PANEL 1920x1080', width: 1920, height: 1080 },
  { id: 'banner-1500', label: 'BANNER 1500x500', width: 1500, height: 500 }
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
