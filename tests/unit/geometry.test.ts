import { describe, expect, it } from 'vitest';
import {
  contrastingTextColor,
  fitWithin,
  hexToRgb,
  initialImagePlacement,
  relativeLuminance,
  scaleLayersToCanvas
} from '../../src/model/geometry';
import { createImageLayer, createTextLayer, type CanvasSpec } from '../../src/model/project';

const canvas: CanvasSpec = { width: 1000, height: 500, background: '#ffffff' };

describe('geometria', () => {
  it('encaja una imagen manteniendo la proporcion', () => {
    const size = fitWithin(2000, 1000, 600, 600);
    expect(size.width).toBe(600);
    expect(size.height).toBe(300);
  });

  it('no agranda una imagen que ya cabe', () => {
    const size = fitWithin(100, 50, 600, 600);
    expect(size).toEqual({ width: 100, height: 50 });
  });

  it('coloca la imagen centrada y al 60 % del lienzo', () => {
    const placement = initialImagePlacement(2000, 1000, canvas);
    expect(placement.width).toBe(600);
    expect(placement.height).toBe(300);
    expect(placement.x).toBe(200);
    expect(placement.y).toBe(100);
  });

  it('escala las capas al nuevo tamano conservando las proporciones', () => {
    const text = createTextLayer({ id: 't1', x: 100, y: 100, width: 400, fontSize: 40 });
    const image = createImageLayer({ assetId: 'a1', x: 200, y: 100, width: 200, height: 100 });
    const target: CanvasSpec = { width: 2000, height: 1000, background: '#ffffff' };

    const scaled = scaleLayersToCanvas([text, image], canvas, target);

    const scaledText = scaled[0];
    const scaledImage = scaled[1];

    expect(scaledText.type).toBe('text');
    if (scaledText.type === 'text') {
      expect(scaledText.width).toBe(800);
      expect(scaledText.fontSize).toBe(80);
    }

    expect(scaledImage.type).toBe('image');
    if (scaledImage.type === 'image') {
      expect(scaledImage.width).toBe(400);
      expect(scaledImage.height).toBe(200);
      expect(scaledImage.x).toBe(400);
      expect(scaledImage.y).toBe(200);
    }
  });

  it('convierte el color hexadecimal en canales', () => {
    expect(hexToRgb('#ff8000')).toEqual({ r: 255, g: 128, b: 0 });
    expect(hexToRgb('#f80')).toEqual({ r: 255, g: 136, b: 0 });
  });

  it('calcula la luminancia relativa', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 3);
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 3);
  });

  it('elige un color de texto legible segun el fondo', () => {
    expect(contrastingTextColor('#ffffff')).toBe('#000000');
    expect(contrastingTextColor('#101828')).toBe('#ffffff');
  });
});
