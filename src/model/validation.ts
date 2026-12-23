import { MAX_CANVAS_SIZE, MIN_CANVAS_SIZE } from './presets';
import type { Project } from './project';

export interface ValidationResult {
  ok: boolean;
  error?: string;
}

const ALIGNMENTS = ['left', 'center', 'right'];
const FONT_WEIGHTS = [400, 700];

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isHexColor(value: unknown): boolean {
  return typeof value === 'string' && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
}

export function validateLayer(value: unknown, index: number): ValidationResult {
  if (!isRecord(value)) {
    return { ok: false, error: 'La capa ' + index + ' no es valida' };
  }
  const layer = value;
  if (typeof layer.id !== 'string' || layer.id.length === 0) {
    return { ok: false, error: 'La capa ' + index + ' no tiene identificador' };
  }
  if (
    typeof layer.x !== 'number' ||
    typeof layer.y !== 'number' ||
    !Number.isFinite(layer.x) ||
    !Number.isFinite(layer.y)
  ) {
    return { ok: false, error: 'La capa ' + index + ' tiene una posicion invalida' };
  }
  if (typeof layer.rotation !== 'number' || !Number.isFinite(layer.rotation)) {
    return { ok: false, error: 'La capa ' + index + ' tiene una rotacion invalida' };
  }
  if (layer.type === 'text') {
    if (typeof layer.text !== 'string') {
      return { ok: false, error: 'El texto de la capa ' + index + ' no es valido' };
    }
    if (typeof layer.fontFamily !== 'string' || layer.fontFamily.length === 0) {
      return { ok: false, error: 'La fuente de la capa ' + index + ' no es valida' };
    }
    if (typeof layer.fontSize !== 'number' || !(layer.fontSize > 0)) {
      return { ok: false, error: 'El tamano de fuente de la capa ' + index + ' no es valido' };
    }
    if (
      typeof layer.fontWeight !== 'number' ||
      !FONT_WEIGHTS.includes(layer.fontWeight as 400 | 700)
    ) {
      return { ok: false, error: 'El grosor de la capa ' + index + ' no es valido' };
    }
    if (!isHexColor(layer.fill)) {
      return { ok: false, error: 'El color de la capa ' + index + ' no es valido' };
    }
    if (typeof layer.align !== 'string' || !ALIGNMENTS.includes(layer.align)) {
      return { ok: false, error: 'La alineacion de la capa ' + index + ' no es valida' };
    }
    if (typeof layer.width !== 'number' || !(layer.width > 0)) {
      return { ok: false, error: 'El ancho de la capa ' + index + ' no es valido' };
    }
    return { ok: true };
  }
  if (layer.type === 'image') {
    if (typeof layer.assetId !== 'string' || layer.assetId.length === 0) {
      return { ok: false, error: 'La imagen de la capa ' + index + ' no tiene recurso' };
    }
    if (typeof layer.width !== 'number' || !(layer.width > 0)) {
      return { ok: false, error: 'El ancho de la capa ' + index + ' no es valido' };
    }
    if (typeof layer.height !== 'number' || !(layer.height > 0)) {
      return { ok: false, error: 'El alto de la capa ' + index + ' no es valido' };
    }
    return { ok: true };
  }
  return { ok: false, error: 'Tipo de capa desconocido: ' + String(layer.type) };
}

export function validateProject(value: unknown): ValidationResult {
  if (!isRecord(value)) {
    return { ok: false, error: 'El proyecto no es valido' };
  }
  if (value.version !== 1) {
    return { ok: false, error: 'Version de proyecto desconocida: ' + String(value.version) };
  }
  const canvas = value.canvas;
  if (!isRecord(canvas)) {
    return { ok: false, error: 'El lienzo no es valido' };
  }
  if (
    typeof canvas.width !== 'number' ||
    typeof canvas.height !== 'number' ||
    !Number.isInteger(canvas.width) ||
    !Number.isInteger(canvas.height) ||
    canvas.width < MIN_CANVAS_SIZE ||
    canvas.width > MAX_CANVAS_SIZE ||
    canvas.height < MIN_CANVAS_SIZE ||
    canvas.height > MAX_CANVAS_SIZE
  ) {
    return { ok: false, error: 'Las medidas del lienzo no son validas' };
  }
  if (!isHexColor(canvas.background)) {
    return { ok: false, error: 'El color de fondo no es valido' };
  }
  if (!Array.isArray(value.layers)) {
    return { ok: false, error: 'La lista de capas no es valida' };
  }
  for (let index = 0; index < value.layers.length; index += 1) {
    const result = validateLayer(value.layers[index], index);
    if (!result.ok) {
      return result;
    }
  }
  return { ok: true };
}

export function validateProjectFile(value: unknown): ValidationResult {
  if (!isRecord(value)) {
    return { ok: false, error: 'El archivo no es valido' };
  }
  if (value.format !== 'text-to-img') {
    return { ok: false, error: 'El archivo no es un proyecto de TextToImg' };
  }
  if (value.version !== 1) {
    return { ok: false, error: 'Version de proyecto desconocida: ' + String(value.version) };
  }
  if (!isRecord(value.assets)) {
    return { ok: false, error: 'Los recursos del archivo no son validos' };
  }
  for (const [id, asset] of Object.entries(value.assets)) {
    if (!isRecord(asset) || typeof asset.dataURL !== 'string' || !asset.dataURL.startsWith('data:')) {
      return { ok: false, error: 'El recurso ' + id + ' no es valido' };
    }
  }
  return validateProject({ version: value.version, canvas: value.canvas, layers: value.layers });
}
