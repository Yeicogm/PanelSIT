export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface ColorKeyOptions {
  tolerance: number;
  feather: number;
}

export type PixelBuffer = Uint8ClampedArray<ArrayBuffer>;

export interface ColorKeyResult {
  data: PixelBuffer;
  removed: number;
}

export const MAX_TOLERANCE = 255;
export const DEFAULT_TOLERANCE = 48;
export const DEFAULT_FEATHER = 24;

/**
 * Distancia perceptiva entre dos colores (formula "redmean"): pesa mas el
 * canal verde, que es donde el ojo distingue mejor, y penaliza los cambios
 * de tono en la parte azul.
 */
export function colorDistance(a: Rgb, b: Rgb): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  const rmean = (a.r + b.r) / 2;
  const distance =
    Math.sqrt(
      (2 + rmean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rmean) / 256) * db * db
    ) / 3;
  return distance;
}

export function rgbToHex(color: Rgb): string {
  const part = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
  return '#' + part(color.r) + part(color.g) + part(color.b);
}

export function hexToRgb(hex: string): Rgb {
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

/**
 * Vuelve transparente todo pixel dentro de la tolerancia del color clave y
 * deja los pixeles de la banda de suavizado con alfa proporcional, para que
 * el recorte no deje un escalon.
 */
export function applyColorKey(
  pixels: PixelBuffer,
  key: Rgb,
  options: ColorKeyOptions
): ColorKeyResult {
  const tolerance = Math.max(0, Math.min(MAX_TOLERANCE, options.tolerance));
  const feather = Math.max(0, Math.min(MAX_TOLERANCE, options.feather));
  const out = new Uint8ClampedArray(new ArrayBuffer(pixels.length));
  out.set(pixels);
  let removed = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    const distance = colorDistance(
      { r: pixels[index], g: pixels[index + 1], b: pixels[index + 2] },
      key
    );
    if (distance <= tolerance) {
      out[index + 3] = 0;
      removed += 1;
    } else if (feather > 0 && distance <= tolerance + feather) {
      const ratio = (distance - tolerance) / feather;
      out[index + 3] = Math.round(pixels[index + 3] * ratio);
    }
  }

  return { data: out, removed };
}
