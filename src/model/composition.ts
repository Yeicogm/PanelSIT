import type { Align, CanvasSpec } from './project';

export const TEXT_LINE_HEIGHT = 1.25;

export const COMPOSITION_PADDING_RATIO = 0.06;
export const COMPOSITION_IMAGE_COLUMN_RATIO = 0.46;
export const COMPOSITION_IMAGE_ROW_RATIO = 0.46;
export const COMPOSITION_MAX_IMAGE_UPSCALE = 2;

export type ImagePlacement = 'left' | 'right' | 'top' | 'bottom';

export const IMAGE_PLACEMENTS: ImagePlacement[] = ['left', 'right', 'top', 'bottom'];

export interface FontSpec {
  family: string;
  weight: number;
}

export interface TextMeasurer {
  width(text: string, fontSize: number, font: FontSpec): number;
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface MeasuredText {
  lines: string[];
  width: number;
  height: number;
  overflow: boolean;
}

export interface TextLayout extends Box {
  fontSize: number;
  lines: string[];
}

export type ImageLayout = Box;

export interface NaturalSize {
  naturalWidth: number;
  naturalHeight: number;
}

export interface CompositionInput {
  canvas: CanvasSpec;
  text: string;
  font: FontSpec;
  align: Align;
  image?: NaturalSize | null;
  imagePlacement?: ImagePlacement;
}

export interface Composition {
  image: ImageLayout | null;
  text: TextLayout;
}

export interface FitTextOptions {
  minFontSize?: number;
  maxFontSize?: number;
  safetyRatio?: number;
}

export function wrapText(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: FontSpec,
  measurer: TextMeasurer
): string[] {
  const paragraphs = text.replace(/\r\n/g, '\n').split('\n');
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter((word) => word.length > 0);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const word of words) {
      const candidate = current.length > 0 ? current + ' ' + word : word;
      if (current.length > 0 && measurer.width(candidate, fontSize, font) > maxWidth) {
        lines.push(current);
        current = word;
        continue;
      }
      current = candidate;
    }
    lines.push(current);
  }

  return lines;
}

export function measureTextBlock(
  text: string,
  fontSize: number,
  font: FontSpec,
  maxWidth: number,
  measurer: TextMeasurer
): MeasuredText {
  const lines = wrapText(text, maxWidth, fontSize, font, measurer);
  let width = 0;
  let overflow = false;

  for (const line of lines) {
    const lineWidth = measurer.width(line, fontSize, font);
    if (lineWidth > maxWidth + 0.5) {
      overflow = true;
    }
    width = Math.max(width, lineWidth);
  }

  return {
    lines,
    width,
    height: lines.length * fontSize * TEXT_LINE_HEIGHT,
    overflow
  };
}

export function fitTextInBox(
  box: Box,
  text: string,
  font: FontSpec,
  measurer: TextMeasurer,
  options: FitTextOptions = {}
): TextLayout {
  const minFontSize = Math.max(4, Math.round(options.minFontSize ?? 8));
  const safetyRatio = options.safetyRatio ?? 0.96;
  const usableHeight = Math.max(1, box.height * safetyRatio);
  const heightLimit = Math.floor(usableHeight / TEXT_LINE_HEIGHT);
  const maxFontSize = Math.max(minFontSize, Math.min(heightLimit, options.maxFontSize ?? heightLimit));

  const measure = (fontSize: number): MeasuredText =>
    measureTextBlock(text, fontSize, font, box.width, measurer);

  const fits = (fontSize: number): boolean => {
    const measured = measure(fontSize);
    return !measured.overflow && measured.height <= usableHeight;
  };

  let low = minFontSize;
  let high = maxFontSize;
  let bestSize = minFontSize;
  let best = measure(minFontSize);

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (fits(middle)) {
      bestSize = middle;
      best = measure(middle);
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }

  if (!fits(bestSize)) {
    best = measure(bestSize);
  }

  const height = best.height;
  const y = Math.round(box.y + Math.max(0, (box.height - height) / 2));

  return {
    x: Math.round(box.x),
    y,
    width: Math.round(box.width),
    height: Math.round(height),
    fontSize: bestSize,
    lines: best.lines
  };
}

export function fitImageInBox(box: Box, natural: NaturalSize): ImageLayout {
  const scale = Math.min(
    box.width / natural.naturalWidth,
    box.height / natural.naturalHeight,
    COMPOSITION_MAX_IMAGE_UPSCALE
  );
  const width = Math.max(1, Math.round(natural.naturalWidth * scale));
  const height = Math.max(1, Math.round(natural.naturalHeight * scale));

  return {
    x: Math.round(box.x + (box.width - width) / 2),
    y: Math.round(box.y + (box.height - height) / 2),
    width,
    height
  };
}

export function composePanel(input: CompositionInput, measurer: TextMeasurer): Composition {
  const { canvas } = input;
  const padding = Math.max(
    8,
    Math.round(Math.min(canvas.width, canvas.height) * COMPOSITION_PADDING_RATIO)
  );
  const innerWidth = Math.max(1, canvas.width - padding * 2);
  const innerHeight = Math.max(1, canvas.height - padding * 2);
  const gap = Math.max(8, Math.round(padding * 0.8));
  const placement = input.imagePlacement ?? 'left';

  let image: ImageLayout | null = null;
  let textBox: Box;

  if (input.image && input.image.naturalWidth > 0 && input.image.naturalHeight > 0) {
    if (placement === 'left' || placement === 'right') {
      const columnWidth = Math.max(1, Math.round(innerWidth * COMPOSITION_IMAGE_COLUMN_RATIO));
      const columnX = placement === 'left' ? padding : canvas.width - padding - columnWidth;
      image = fitImageInBox(
        { x: columnX, y: padding, width: columnWidth, height: innerHeight },
        input.image
      );
      const textX = placement === 'left' ? columnX + columnWidth + gap : padding;
      const textRight = placement === 'left' ? canvas.width - padding : columnX - gap;
      textBox = {
        x: textX,
        y: padding,
        width: Math.max(40, textRight - textX),
        height: innerHeight
      };
    } else {
      const rowHeight = Math.max(1, Math.round(innerHeight * COMPOSITION_IMAGE_ROW_RATIO));
      const rowY = placement === 'top' ? padding : padding + innerHeight - rowHeight;
      image = fitImageInBox({ x: padding, y: rowY, width: innerWidth, height: rowHeight }, input.image);
      const textY = placement === 'top' ? rowY + rowHeight + gap : padding;
      const textBottom = placement === 'top' ? padding + innerHeight : rowY - gap;
      textBox = {
        x: padding,
        y: textY,
        width: innerWidth,
        height: Math.max(40, textBottom - textY)
      };
    }
  } else {
    textBox = {
      x: padding,
      y: padding,
      width: Math.max(40, innerWidth),
      height: innerHeight
    };
  }

  const text = fitTextInBox(textBox, input.text, input.font, measurer);

  return { image, text };
}
