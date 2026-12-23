export interface AssetEntry {
  id: string;
  blob: Blob;
  name: string;
  mime: string;
  canvas: HTMLCanvasElement;
}

export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];

export function isAcceptedImageType(type: string): boolean {
  return ACCEPTED_IMAGE_TYPES.includes(type.toLowerCase());
}

export function createAssetId(): string {
  return 'asset-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

export async function decodeImageBlob(blob: Blob): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('El navegador no permite crear un contexto 2D');
  }

  try {
    const bitmap = await createImageBitmap(blob, { imageOrientation: 'from-image' });
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    return canvas;
  } catch {
    const url = URL.createObjectURL(blob);
    try {
      const image = await loadImageElement(url);
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      context.drawImage(image, 0, 0);
      return canvas;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo decodificar la imagen'));
    image.src = url;
  });
}
