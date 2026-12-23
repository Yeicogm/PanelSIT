import { describe, expect, it } from 'vitest';
import {
  blobToDataURL,
  dataURLToBlob,
  deserializeProjectFile,
  serializeProject
} from '../../src/model/serialize';
import { createImageLayer, createTextLayer, type Project } from '../../src/model/project';
import { validateProjectFile } from '../../src/model/validation';

function projectWithImage(assetId: string): Project {
  return {
    version: 1,
    canvas: { width: 800, height: 600, background: '#101828' },
    layers: [
      createTextLayer({ id: 'texto-1', x: 10, y: 20, text: 'Hola' }),
      createImageLayer({ assetId, x: 100, y: 200, width: 300, height: 150 })
    ]
  };
}

describe('serializacion de proyectos', () => {
  it('convierte un blob en data URL y de vuelta', async () => {
    const blob = new Blob([new Uint8Array([1, 2, 3, 250])], { type: 'image/png' });
    const dataURL = await blobToDataURL(blob);
    expect(dataURL.startsWith('data:image/png;base64,')).toBe(true);

    const restored = await dataURLToBlob(dataURL);
    expect(restored.type).toBe('image/png');
    expect(Array.from(new Uint8Array(await restored.arrayBuffer()))).toEqual([1, 2, 3, 250]);
  });

  it('guarda y restaura un proyecto con imagen', async () => {
    const blob = new Blob([new Uint8Array([9, 8, 7])], { type: 'image/jpeg' });
    const assets = new Map([['asset-1', blob]]);
    const project = projectWithImage('asset-1');

    const file = await serializeProject(project, assets);
    expect(file.format).toBe('text-to-img');
    expect(Object.keys(file.assets)).toEqual(['asset-1']);

    const json = JSON.stringify(file);
    const result = await deserializeProjectFile(json);

    expect(result.project.canvas).toEqual(project.canvas);
    expect(result.project.layers).toHaveLength(2);
    expect(result.project.layers[1]).toEqual(project.layers[1]);
    const restoredBlob = result.assets.get('asset-1');
    expect(restoredBlob).toBeDefined();
    expect(restoredBlob?.type).toBe('image/jpeg');
    expect(Array.from(new Uint8Array(await (restoredBlob as Blob).arrayBuffer()))).toEqual([9, 8, 7]);
  });

  it('falla cuando falta el recurso de una imagen', async () => {
    const project = projectWithImage('asset-faltante');
    await expect(serializeProject(project, new Map())).rejects.toThrow(/Falta el recurso/);
  });

  it('rechaza un JSON invalido', async () => {
    await expect(deserializeProjectFile('esto no es json')).rejects.toThrow(/JSON/);
  });

  it('rechaza un formato desconocido', async () => {
    const json = JSON.stringify({ format: 'otro', version: 1, canvas: {}, layers: [], assets: {} });
    await expect(deserializeProjectFile(json)).rejects.toThrow(/TextToImg/);
  });

  it('rechaza una version desconocida', async () => {
    const json = JSON.stringify({
      format: 'text-to-img',
      version: 99,
      canvas: { width: 10, height: 10, background: '#000000' },
      layers: [],
      assets: {}
    });
    await expect(deserializeProjectFile(json)).rejects.toThrow(/Version/);
  });

  it('valida un archivo de proyecto bien formado', () => {
    const result = validateProjectFile({
      format: 'text-to-img',
      version: 1,
      canvas: { width: 100, height: 100, background: '#ffffff' },
      layers: [],
      assets: {}
    });
    expect(result.ok).toBe(true);
  });

  it('valida un proyecto con capas validas', () => {
    const result = validateProjectFile({
      format: 'text-to-img',
      version: 1,
      canvas: { width: 100, height: 100, background: '#ffffff' },
      layers: [
        {
          id: 'a',
          type: 'text',
          x: 0,
          y: 0,
          rotation: 0,
          text: 'Hola',
          fontFamily: 'Inter',
          fontSize: 20,
          fontWeight: 400,
          fill: '#000000',
          align: 'left',
          width: 100
        }
      ],
      assets: {}
    });
    expect(result.ok).toBe(true);
  });

  it('detecta una capa con datos invalidos', () => {
    const result = validateProjectFile({
      format: 'text-to-img',
      version: 1,
      canvas: { width: 100, height: 100, background: '#ffffff' },
      layers: [{ id: 'a', type: 'text', x: 'x', y: 0, rotation: 0 }],
      assets: {}
    });
    expect(result.ok).toBe(false);
  });
});
