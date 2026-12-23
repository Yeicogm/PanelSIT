import type Konva from 'konva';
import type { CanvasSpec } from '../model/project';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export const EXPORT_MIME: Record<ExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp'
};

export const EXPORT_EXTENSION: Record<ExportFormat, string> = {
  png: 'png',
  jpeg: 'jpg',
  webp: 'webp'
};

export const EXPORT_QUALITY = 0.92;

export const TRANSFORMER_NAME = 'selection-transformer';

export function buildExportFileName(
  width: number,
  height: number,
  format: ExportFormat,
  date: Date = new Date()
): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const stamp =
    String(date.getFullYear()) +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    '-' +
    pad(date.getHours()) +
    pad(date.getMinutes());
  return 'text-to-img-' + width + 'x' + height + '-' + stamp + '.' + EXPORT_EXTENSION[format];
}

function snapshotToCanvas(stage: Konva.Stage, canvas: CanvasSpec): HTMLCanvasElement {
  const previousWidth = stage.width();
  const previousHeight = stage.height();
  const previousScaleX = stage.scaleX();
  const previousScaleY = stage.scaleY();
  const transformer = stage.findOne('.' + TRANSFORMER_NAME);
  const transformerWasVisible = transformer ? transformer.visible() : false;

  if (transformer) {
    transformer.visible(false);
  }
  stage.width(canvas.width);
  stage.height(canvas.height);
  stage.scale({ x: 1, y: 1 });

  try {
    return stage.toCanvas({
      x: 0,
      y: 0,
      width: canvas.width,
      height: canvas.height,
      pixelRatio: 1
    });
  } finally {
    stage.width(previousWidth);
    stage.height(previousHeight);
    stage.scale({ x: previousScaleX, y: previousScaleY });
    if (transformer) {
      transformer.visible(transformerWasVisible);
    }
    stage.batchDraw();
  }
}

export async function exportStageToBlob(
  stage: Konva.Stage,
  canvas: CanvasSpec,
  format: ExportFormat,
  quality: number = EXPORT_QUALITY
): Promise<Blob> {
  const target = snapshotToCanvas(stage, canvas);
  const mime = EXPORT_MIME[format];
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    try {
      target.toBlob((value) => {
        if (value) {
          resolve(value);
        } else {
          reject(new Error('El navegador no pudo generar la imagen'));
        }
      }, mime, quality);
    } catch (error) {
      reject(error);
    }
  });
  return blob;
}
