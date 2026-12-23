export const HISTORY_LIMIT = 50;
export const COALESCE_WINDOW_MS = 1000;

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  coalesceKey?: string;
  coalesceUntil: number;
}

export interface CommitOptions {
  coalesceKey?: string;
  coalesceWindowMs?: number;
  now?: number;
}

export function createHistory<T>(present: T): HistoryState<T> {
  return { past: [], present, future: [], coalesceUntil: 0 };
}

export function commit<T>(
  history: HistoryState<T>,
  next: T,
  options: CommitOptions = {}
): HistoryState<T> {
  const now = options.now ?? Date.now();
  const windowMs = options.coalesceWindowMs ?? COALESCE_WINDOW_MS;
  const canCoalesce =
    Boolean(options.coalesceKey) &&
    history.coalesceKey === options.coalesceKey &&
    now <= history.coalesceUntil;

  if (canCoalesce) {
    return { ...history, present: next, future: [] };
  }

  const past = [...history.past, history.present];
  const trimmed =
    past.length > HISTORY_LIMIT ? past.slice(past.length - HISTORY_LIMIT) : past;

  return {
    past: trimmed,
    present: next,
    future: [],
    coalesceKey: options.coalesceKey,
    coalesceUntil: options.coalesceKey ? now + windowMs : 0
  };
}

export function undo<T>(history: HistoryState<T>): HistoryState<T> {
  if (history.past.length === 0) {
    return history;
  }
  const previous = history.past[history.past.length - 1];
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future],
    coalesceUntil: 0
  };
}

export function redo<T>(history: HistoryState<T>): HistoryState<T> {
  if (history.future.length === 0) {
    return history;
  }
  const next = history.future[0];
  return {
    past: [...history.past, history.present],
    present: next,
    future: history.future.slice(1),
    coalesceUntil: 0
  };
}

export function canUndo<T>(history: HistoryState<T>): boolean {
  return history.past.length > 0;
}

export function canRedo<T>(history: HistoryState<T>): boolean {
  return history.future.length > 0;
}
