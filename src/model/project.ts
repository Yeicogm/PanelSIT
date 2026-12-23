export const PROJECT_VERSION = 1 as const;

export type Align = 'left' | 'center' | 'right';
export type FontWeight = 400 | 700;

export interface CanvasSpec {
  width: number;
  height: number;
  background: string;
}

export interface LayerBase {
  id: string;
  x: number;
  y: number;
  rotation: number;
}

export interface TextLayer extends LayerBase {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: FontWeight;
  fill: string;
  align: Align;
  width: number;
}

export interface ImageLayer extends LayerBase {
  type: 'image';
  assetId: string;
  width: number;
  height: number;
}

export type Layer = TextLayer | ImageLayer;

export interface Project {
  version: typeof PROJECT_VERSION;
  canvas: CanvasSpec;
  layers: Layer[];
}

export const DEFAULT_PANEL_WIDTH = 512;
export const DEFAULT_PANEL_HEIGHT = 384;
export const DEFAULT_TEXT_WIDTH = 400;
export const DEFAULT_FONT_SIZE = 64;
export const DEFAULT_FONT_FAMILY = 'Inter';

let layerSequence = 0;

export function nextLayerId(): string {
  layerSequence += 1;
  return 'layer-' + Date.now().toString(36) + '-' + layerSequence.toString(36);
}

export function createEmptyProject(): Project {
  return {
    version: PROJECT_VERSION,
    canvas: { width: DEFAULT_PANEL_WIDTH, height: DEFAULT_PANEL_HEIGHT, background: '#ffffff' },
    layers: []
  };
}

export function createTextLayer(params: Partial<TextLayer> & { x: number; y: number }): TextLayer {
  return {
    id: params.id ?? nextLayerId(),
    type: 'text',
    x: params.x,
    y: params.y,
    rotation: params.rotation ?? 0,
    text: params.text ?? 'Texto',
    fontFamily: params.fontFamily ?? DEFAULT_FONT_FAMILY,
    fontSize: params.fontSize ?? DEFAULT_FONT_SIZE,
    fontWeight: params.fontWeight ?? 400,
    fill: params.fill ?? '#000000',
    align: params.align ?? 'left',
    width: params.width ?? DEFAULT_TEXT_WIDTH
  };
}

export function createImageLayer(params: {
  assetId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}): ImageLayer {
  return {
    id: nextLayerId(),
    type: 'image',
    x: params.x,
    y: params.y,
    rotation: 0,
    assetId: params.assetId,
    width: params.width,
    height: params.height
  };
}

export function isTextLayer(layer: Layer): layer is TextLayer {
  return layer.type === 'text';
}

export function isImageLayer(layer: Layer): layer is ImageLayer {
  return layer.type === 'image';
}

export function findLayer(project: Project, id: string | null): Layer | undefined {
  if (!id) return undefined;
  return project.layers.find((layer) => layer.id === id);
}

export function layerLabel(layer: Layer): string {
  if (layer.type === 'text') {
    const flat = layer.text.trim().replace(/\s+/g, ' ');
    if (!flat) return 'Texto vacio';
    return flat.length > 28 ? flat.slice(0, 28) + '...' : flat;
  }
  return 'Imagen';
}

export function cloneProject(project: Project): Project {
  return {
    version: project.version,
    canvas: { ...project.canvas },
    layers: project.layers.map((layer) => ({ ...layer }))
  };
}
