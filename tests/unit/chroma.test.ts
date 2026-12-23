import { describe, expect, it } from 'vitest';
import {
  DEFAULT_FEATHER,
  DEFAULT_TOLERANCE,
  applyColorKey,
  colorDistance,
  hexToRgb,
  rgbToHex
} from '../../src/model/chroma';

function rgba(values: number[]): Uint8ClampedArray<ArrayBuffer> {
  const buffer = new ArrayBuffer(values.length);
  const view = new Uint8ClampedArray(buffer);
  view.set(values);
  return view;
}

describe('quitar color de fondo', () => {
  it('convierte en color hexadecimal', () => {
    expect(rgbToHex({ r: 0, g: 144, b: 177 })).toBe('#0090b1');
    expect(hexToRgb('#0090b1')).toEqual({ r: 0, g: 144, b: 177 });
    expect(hexToRgb('#09b')).toEqual({ r: 0, g: 153, b: 187 });
  });

  it('mide la distancia entre colores', () => {
    expect(colorDistance({ r: 10, g: 10, b: 10 }, { r: 10, g: 10, b: 10 })).toBe(0);
    expect(
      colorDistance({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 })
    ).toBeGreaterThan(200);
  });

  it('deja transparentes los pixeles del color clave', () => {
    const pixels = rgba([
      255, 255, 255, 255,
      0, 144, 177, 255,
      250, 250, 250, 255
    ]);
    const result = applyColorKey(pixels, { r: 255, g: 255, b: 255 }, {
      tolerance: DEFAULT_TOLERANCE,
      feather: 0
    });
    expect(result.removed).toBe(2);
    expect(result.data[3]).toBe(0);
    expect(result.data[7]).toBe(255);
    expect(result.data[11]).toBe(0);
  });

  it('suaviza el borde con la banda de feather', () => {
    const pixels = rgba([255, 240, 240, 255]);
    const result = applyColorKey(pixels, { r: 255, g: 255, b: 255 }, {
      tolerance: 0,
      feather: DEFAULT_FEATHER
    });
    expect(result.removed).toBe(0);
    expect(result.data[3]).toBeGreaterThan(0);
    expect(result.data[3]).toBeLessThan(255);
  });

  it('no toca los pixeles lejanos ni el canal de color', () => {
    const pixels = rgba([10, 20, 30, 255]);
    const result = applyColorKey(pixels, { r: 255, g: 255, b: 255 }, {
      tolerance: 10,
      feather: 0
    });
    expect(result.removed).toBe(0);
    expect(Array.from(result.data)).toEqual([10, 20, 30, 255]);
  });
});
