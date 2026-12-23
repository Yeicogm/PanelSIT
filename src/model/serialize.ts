import type { CanvasSpec, Layer, Project } from './project';
import { validateProjectFile } from './validation';

export const PROJECT_FORMAT = 'text-to-img';

export interface ProjectAssetFile {
  name: string;
  mime: string;
  dataURL: string;
}

export interface ProjectFile {
  format: typeof PROJECT_FORMAT;
  version: 1;
  canvas: CanvasSpec;
  layers: Layer[];
  assets: Record<string, ProjectAssetFile>;
}

export interface DeserializedProject {
  project: Project;
  assets: Map<string, Blob>;
}

export async function blobToDataURL(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let index = 0; index < bytes.length; index += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunkSize));
  }
  const mime = blob.type || 'application/octet-stream';
  return 'data:' + mime + ';base64,' + btoa(binary);
}

export async function dataURLToBlob(dataURL: string): Promise<Blob> {
  const match = /^data:([^;,]*)((?:;[^;,]+)*),(.*)$/.exec(dataURL);
  if (!match) {
    throw new Error('El recurso codificado no es valido');
  }
  const mime = match[1] || 'application/octet-stream';
  const parameters = match[2] || '';
  const payload = match[3] || '';
  if (parameters.split(';').includes('base64')) {
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(payload)], { type: mime });
}

export async function serializeProject(
  project: Project,
  assets: Map<string, Blob>
): Promise<ProjectFile> {
  const fileAssets: Record<string, ProjectAssetFile> = {};
  for (const layer of project.layers) {
    if (layer.type !== 'image' || fileAssets[layer.assetId]) {
      continue;
    }
    const blob = assets.get(layer.assetId);
    if (!blob) {
      throw new Error('Falta el recurso de imagen ' + layer.assetId);
    }
    fileAssets[layer.assetId] = {
      name: layer.assetId,
      mime: blob.type || 'image/png',
      dataURL: await blobToDataURL(blob)
    };
  }
  return {
    format: PROJECT_FORMAT,
    version: 1,
    canvas: { ...project.canvas },
    layers: project.layers.map((layer) => ({ ...layer })),
    assets: fileAssets
  };
}

export async function deserializeProjectFile(text: string): Promise<DeserializedProject> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('El archivo no contiene JSON valido');
  }
  const validation = validateProjectFile(parsed);
  if (!validation.ok) {
    throw new Error(validation.error ?? 'El archivo de proyecto no es valido');
  }
  const file = parsed as ProjectFile;
  const assets = new Map<string, Blob>();
  for (const [id, asset] of Object.entries(file.assets)) {
    assets.set(id, await dataURLToBlob(asset.dataURL));
  }
  return {
    project: {
      version: 1,
      canvas: { ...file.canvas },
      layers: file.layers.map((layer) => ({ ...layer }))
    },
    assets
  };
}
