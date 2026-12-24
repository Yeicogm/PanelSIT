import { describe, expect, it } from 'vitest';
import {
  composePanel,
  fitImageInBox,
  fitTextInBox,
  measureTextBlock,
  wrapText,
  IMAGE_PLACEMENTS,
  type FontSpec,
  type TextMeasurer
} from '../../src/model/composition';
import type { CanvasSpec } from '../../src/model/project';

const canvas: CanvasSpec = { width: 512, height: 384, background: '#ffffff' };
const font: FontSpec = { family: 'Inter', weight: 400 };

// Medidor falso: cada caracter mide la mitad del tamano de fuente.
const measurer: TextMeasurer = {
  width: (text, fontSize) => text.length * fontSize * 0.5
};

describe('composicion del panel', () => {
  it('parte el texto en lineas que caben en el ancho', () => {
    const lines = wrapText('uno dos tres cuatro', 120, 20, font, measurer);
    expect(lines.length).toBeGreaterThan(1);
    for (const line of lines) {
      expect(measurer.width(line, 20, font)).toBeLessThanOrEqual(120);
    }
  });

  it('respeta los saltos de linea del texto', () => {
    const lines = wrapText('primera\nsegunda', 400, 20, font, measurer);
    expect(lines).toEqual(['primera', 'segunda']);
  });

  it('detecta el texto que no cabe en el ancho', () => {
    const measured = measureTextBlock('palabramuylargadegolpe', 40, font, 100, measurer);
    expect(measured.overflow).toBe(true);
  });

  it('elige el mayor tamano de fuente que cabe en la caja', () => {
    const box = { x: 0, y: 0, width: 400, height: 300 };
    const layout = fitTextInBox(box, 'Hola', font, measurer);
    expect(layout.fontSize).toBeGreaterThan(100);
    expect(layout.height).toBeLessThanOrEqual(box.height);
  });

  it('reduce la fuente cuando el texto es largo', () => {
    const box = { x: 0, y: 0, width: 400, height: 300 };
    const corto = fitTextInBox(box, 'Hola', font, measurer);
    const largo = fitTextInBox(box, 'Hola mundo entero con mucho texto', font, measurer);
    expect(largo.fontSize).toBeLessThan(corto.fontSize);
    expect(largo.height).toBeLessThanOrEqual(box.height);
  });

  it('centra verticalmente el texto dentro de la caja', () => {
    const box = { x: 10, y: 20, width: 400, height: 300 };
    const layout = fitTextInBox(box, 'Hola', font, measurer);
    expect(layout.y).toBeGreaterThanOrEqual(box.y);
    expect(layout.y + layout.height).toBeLessThanOrEqual(box.y + box.height);
  });

  it('coloca la imagen a la izquierda y mantiene su proporcion', () => {
    const composition = composePanel(
      { canvas, text: 'Texto a la derecha', font, align: 'left', image: { naturalWidth: 800, naturalHeight: 400 } },
      measurer
    );

    expect(composition.image).not.toBeNull();
    const image = composition.image!;
    expect(image.x).toBeLessThan(canvas.width / 2);
    expect(image.width / image.height).toBeCloseTo(2, 1);
    expect(composition.text.x).toBeGreaterThan(image.x + image.width);
    expect(composition.text.x + composition.text.width).toBeLessThanOrEqual(canvas.width);
  });

  it('centra el texto verticalmente en la columna derecha', () => {
    const composition = composePanel(
      { canvas, text: 'Hola', font, align: 'left', image: { naturalWidth: 400, naturalHeight: 400 } },
      measurer
    );
    const text = composition.text;
    expect(text.y).toBeGreaterThanOrEqual(0);
    expect(text.y + text.height).toBeLessThanOrEqual(canvas.height);
  });

  it('usa todo el panel cuando no hay imagen', () => {
    const composition = composePanel({ canvas, text: 'Hola', font, align: 'center' }, measurer);
    expect(composition.image).toBeNull();
    expect(composition.text.width).toBeGreaterThan(canvas.width * 0.8);
  });

  it('ajusta una imagen dentro de su columna', () => {
    const box = { x: 0, y: 0, width: 100, height: 100 };
    const image = fitImageInBox(box, { naturalWidth: 200, naturalHeight: 100 });
    expect(image.width).toBe(100);
    expect(image.height).toBe(50);
    expect(image.y).toBe(25);
  });

  it('coloca la imagen a la derecha y el texto a su izquierda', () => {
    const composition = composePanel(
      {
        canvas,
        text: 'Texto a la izquierda',
        font,
        align: 'left',
        image: { naturalWidth: 400, naturalHeight: 400 },
        imagePlacement: 'right'
      },
      measurer
    );

    const image = composition.image!;
    expect(image.x).toBeGreaterThan(canvas.width / 2);
    expect(composition.text.x + composition.text.width).toBeLessThanOrEqual(image.x);
    expect(composition.text.x + composition.text.width).toBeLessThanOrEqual(canvas.width);
  });

  it('coloca la imagen arriba y el texto debajo', () => {
    const composition = composePanel(
      {
        canvas,
        text: 'Texto debajo',
        font,
        align: 'left',
        image: { naturalWidth: 800, naturalHeight: 400 },
        imagePlacement: 'top'
      },
      measurer
    );

    const image = composition.image!;
    expect(image.y).toBeLessThan(canvas.height / 2);
    expect(composition.text.y).toBeGreaterThan(image.y + image.height);
    expect(composition.text.y + composition.text.height).toBeLessThanOrEqual(canvas.height);
  });

  it('coloca la imagen abajo y el texto encima', () => {
    const composition = composePanel(
      {
        canvas,
        text: 'Texto encima',
        font,
        align: 'left',
        image: { naturalWidth: 800, naturalHeight: 400 },
        imagePlacement: 'bottom'
      },
      measurer
    );

    const image = composition.image!;
    expect(image.y + image.height).toBeGreaterThan(canvas.height / 2);
    expect(composition.text.y + composition.text.height).toBeLessThanOrEqual(image.y);
    expect(composition.text.y).toBeGreaterThanOrEqual(0);
  });

  it('mantiene el texto dentro del panel en cualquier colocacion', () => {
    for (const placement of IMAGE_PLACEMENTS) {
      const composition = composePanel(
        {
          canvas,
          text: 'SIT 2026',
          font,
          align: 'center',
          image: { naturalWidth: 603, naturalHeight: 603 },
          imagePlacement: placement
        },
        measurer
      );

      const image = composition.image!;
      const text = composition.text;
      expect(image.x).toBeGreaterThanOrEqual(0);
      expect(image.x + image.width).toBeLessThanOrEqual(canvas.width);
      expect(image.y).toBeGreaterThanOrEqual(0);
      expect(image.y + image.height).toBeLessThanOrEqual(canvas.height);
      expect(text.x).toBeGreaterThanOrEqual(0);
      expect(text.x + text.width).toBeLessThanOrEqual(canvas.width);
      expect(text.y).toBeGreaterThanOrEqual(0);
      expect(text.y + text.height).toBeLessThanOrEqual(canvas.height);
    }
  });
});
