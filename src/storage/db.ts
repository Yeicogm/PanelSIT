import { openDB, type IDBPDatabase } from 'idb';
import type { Project } from '../model/project';

export const DB_NAME = 'text-to-img';
export const DB_VERSION = 1;
export const PROJECT_KEY = 'current';

export interface StoredAsset {
  id: string;
  blob: Blob;
  name: string;
  mime: string;
  createdAt: number;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

export function isIndexedDbAvailable(): boolean {
  try {
    return typeof indexedDB !== 'undefined' && indexedDB !== null;
  } catch {
    return false;
  }
}

export function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('projects')) {
          db.createObjectStore('projects');
        }
        if (!db.objectStoreNames.contains('assets')) {
          db.createObjectStore('assets');
        }
      }
    });
  }
  return dbPromise;
}

export async function saveProject(project: Project): Promise<void> {
  const db = await getDb();
  await db.put('projects', project, PROJECT_KEY);
}

export async function loadProject(): Promise<Project | null> {
  const db = await getDb();
  const value = await db.get('projects', PROJECT_KEY);
  return (value as Project | undefined) ?? null;
}

export async function putAsset(asset: StoredAsset): Promise<void> {
  const db = await getDb();
  await db.put('assets', asset, asset.id);
}

export async function getAsset(id: string): Promise<StoredAsset | null> {
  const db = await getDb();
  const value = await db.get('assets', id);
  return (value as StoredAsset | undefined) ?? null;
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('assets', id);
}

export async function listAssetIds(): Promise<string[]> {
  const db = await getDb();
  const keys = await db.getAllKeys('assets');
  return keys.map((key) => String(key));
}

export async function pruneAssets(keep: string[]): Promise<void> {
  const db = await getDb();
  const keys = await db.getAllKeys('assets');
  const keepSet = new Set(keep);
  const tx = db.transaction('assets', 'readwrite');
  await Promise.all(
    keys.map(async (key) => {
      if (!keepSet.has(String(key))) {
        await tx.store.delete(key);
      }
    })
  );
  await tx.done;
}
