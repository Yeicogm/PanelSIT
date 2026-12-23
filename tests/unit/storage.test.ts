import { beforeEach, describe, expect, it } from 'vitest';
import {
  deleteAsset,
  getAsset,
  getDb,
  isIndexedDbAvailable,
  listAssetIds,
  loadProject,
  pruneAssets,
  putAsset,
  saveProject
} from '../../src/storage/db';
import { createAutosave } from '../../src/storage/autosave';
import { createTextLayer, type Project } from '../../src/model/project';

const project: Project = {
  version: 1,
  canvas: { width: 640, height: 480, background: '#ffffff' },
  layers: [createTextLayer({ id: 't1', x: 10, y: 20, text: 'Hola' })]
};

beforeEach(async () => {
  const db = await getDb();
  await db.clear('projects');
  await db.clear('assets');
});

describe('almacenamiento local', () => {
  it('detecta IndexedDB', () => {
    expect(isIndexedDbAvailable()).toBe(true);
  });

  it('guarda y restaura el proyecto', async () => {
    await saveProject(project);
    const stored = await loadProject();
    expect(stored).not.toBeNull();
    expect(stored?.layers).toHaveLength(1);
    expect(stored?.layers[0].id).toBe('t1');
  });

  it('devuelve null cuando no hay proyecto guardado', async () => {
    expect(await loadProject()).toBeNull();
  });

  it('guarda, lee y borra recursos de imagen', async () => {
    const blob = new Blob([new Uint8Array([1, 2])], { type: 'image/png' });
    await putAsset({ id: 'a1', blob, name: 'a.png', mime: 'image/png', createdAt: 1 });

    const stored = await getAsset('a1');
    expect(stored?.name).toBe('a.png');
    expect(stored?.blob.size).toBe(2);

    expect(await listAssetIds()).toEqual(['a1']);

    await deleteAsset('a1');
    expect(await getAsset('a1')).toBeNull();
    expect(await listAssetIds()).toEqual([]);
  });

  it('limpia los recursos que no se usan', async () => {
    const blob = new Blob([new Uint8Array([1])], { type: 'image/png' });
    await putAsset({ id: 'a1', blob, name: 'a.png', mime: 'image/png', createdAt: 1 });
    await putAsset({ id: 'a2', blob, name: 'b.png', mime: 'image/png', createdAt: 2 });

    await pruneAssets(['a2']);

    expect((await listAssetIds()).sort()).toEqual(['a2']);
  });

  it('el autoguardado escribe el proyecto tras el retardo', async () => {
    const controller = createAutosave({
      getProject: () => project,
      getAssetIds: () => [],
      delay: 10
    });
    controller.schedule();
    await new Promise((resolve) => setTimeout(resolve, 60));

    const stored = await loadProject();
    expect(stored?.layers).toHaveLength(1);
    controller.cancel();
  });

  it('el autoguardado avisa de los errores', async () => {
    let received: unknown = null;
    const controller = createAutosave({
      getProject: () => {
        throw new Error('fallo');
      },
      getAssetIds: () => [],
      delay: 5,
      onError: (error) => {
        received = error;
      }
    });
    controller.schedule();
    await new Promise((resolve) => setTimeout(resolve, 40));

    expect(received).toBeInstanceOf(Error);
    controller.cancel();
  });
});
