import type { Project } from '../model/project';
import { pruneAssets, saveProject } from './db';

export interface AutosaveOptions {
  getProject: () => Project;
  getAssetIds: () => string[];
  delay?: number;
  onError?: (error: unknown) => void;
  onSaving?: () => void;
  onSaved?: () => void;
}

export interface AutosaveController {
  schedule(): void;
  flush(): Promise<void>;
  cancel(): void;
}

export const AUTOSAVE_DELAY_MS = 600;

export function createAutosave(options: AutosaveOptions): AutosaveController {
  const delay = options.delay ?? AUTOSAVE_DELAY_MS;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let running = false;

  const run = async (): Promise<void> => {
    options.onSaving?.();
    try {
      await saveProject(options.getProject());
      await pruneAssets(options.getAssetIds());
      options.onSaved?.();
    } catch (error) {
      options.onError?.(error);
    }
  };

  return {
    schedule() {
      if (timer) {
        clearTimeout(timer);
      }
      timer = setTimeout(() => {
        timer = null;
        if (!running) {
          running = true;
          void run().finally(() => {
            running = false;
          });
        }
      }, delay);
    },
    async flush() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      await run();
    },
    cancel() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }
  };
}
