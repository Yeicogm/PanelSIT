import { describe, expect, it } from 'vitest';
import {
  MAX_CANVAS_SIZE,
  MIN_CANVAS_SIZE,
  SIZE_PRESETS,
  isLargeCanvas,
  isValidCanvasSize,
  validateCanvasSize
} from '../../src/model/presets';

describe('presets de tamano', () => {
  it('acepta el limite inferior y el superior', () => {
    expect(isValidCanvasSize(MIN_CANVAS_SIZE, MIN_CANVAS_SIZE)).toBe(true);
    expect(isValidCanvasSize(MAX_CANVAS_SIZE, MAX_CANVAS_SIZE)).toBe(true);
    expect(validateCanvasSize(MIN_CANVAS_SIZE, 100).ok).toBe(true);
    expect(validateCanvasSize(MAX_CANVAS_SIZE, 100).ok).toBe(true);
  });

  it('rechaza valores fuera de rango', () => {
    expect(validateCanvasSize(MIN_CANVAS_SIZE - 1, 100).ok).toBe(false);
    expect(validateCanvasSize(MAX_CANVAS_SIZE + 1, 100).ok).toBe(false);
    expect(validateCanvasSize(100, MIN_CANVAS_SIZE - 1).ok).toBe(false);
    expect(validateCanvasSize(100, MAX_CANVAS_SIZE + 1).ok).toBe(false);
  });

  it('rechaza medidas que no son enteros', () => {
    expect(validateCanvasSize(100.5, 100).ok).toBe(false);
    expect(validateCanvasSize(100, 200.25).ok).toBe(false);
    expect(validateCanvasSize(Number.NaN, 100).ok).toBe(false);
  });

  it('explica el motivo del rechazo', () => {
    const result = validateCanvasSize(4, 100);
    expect(result.ok).toBe(false);
    expect(result.error).toContain('16');
  });

  it('todos los presets estan dentro de los limites', () => {
    for (const preset of SIZE_PRESETS) {
      expect(isValidCanvasSize(preset.width, preset.height)).toBe(true);
    }
  });

  it('avisa de los lienzos grandes', () => {
    expect(isLargeCanvas(4000, 1000)).toBe(true);
    expect(isLargeCanvas(1920, 1080)).toBe(false);
  });
});
