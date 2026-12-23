import { describe, expect, it } from 'vitest';
import {
  COALESCE_WINDOW_MS,
  HISTORY_LIMIT,
  canRedo,
  canUndo,
  commit,
  createHistory,
  redo,
  undo
} from '../../src/model/history';

describe('historial', () => {
  it('guarda, deshace y rehace', () => {
    let history = createHistory({ value: 1 });
    history = commit(history, { value: 2 });
    history = commit(history, { value: 3 });

    expect(history.past).toHaveLength(2);
    expect(history.present).toEqual({ value: 3 });

    history = undo(history);
    expect(history.present).toEqual({ value: 2 });
    expect(canUndo(history)).toBe(true);
    expect(canRedo(history)).toBe(true);

    history = redo(history);
    expect(history.present).toEqual({ value: 3 });
    expect(canRedo(history)).toBe(false);
  });

  it('no hace nada si no hay nada que deshacer', () => {
    const history = createHistory({ value: 1 });
    expect(undo(history)).toBe(history);
    expect(redo(history)).toBe(history);
  });

  it('agrupa las escrituras seguidas en una sola entrada', () => {
    let history = createHistory({ value: 0 });
    history = commit(history, { value: 1 }, { coalesceKey: 'texto-1', now: 1000 });
    history = commit(history, { value: 2 }, { coalesceKey: 'texto-1', now: 1000 + COALESCE_WINDOW_MS - 1 });

    expect(history.past).toHaveLength(1);
    expect(history.present).toEqual({ value: 2 });
  });

  it('crea una entrada nueva cuando pasa la ventana de agrupacion', () => {
    let history = createHistory({ value: 0 });
    history = commit(history, { value: 1 }, { coalesceKey: 'texto-1', now: 1000 });
    history = commit(history, { value: 2 }, { coalesceKey: 'texto-1', now: 1000 + COALESCE_WINDOW_MS + 1 });

    expect(history.past).toHaveLength(2);
  });

  it('no agrupa escrituras con claves distintas', () => {
    let history = createHistory({ value: 0 });
    history = commit(history, { value: 1 }, { coalesceKey: 'texto-1', now: 1000 });
    history = commit(history, { value: 2 }, { coalesceKey: 'texto-2', now: 1001 });

    expect(history.past).toHaveLength(2);
  });

  it('descarta la rehacer al hacer un cambio nuevo', () => {
    let history = createHistory({ value: 1 });
    history = commit(history, { value: 2 });
    history = undo(history);
    expect(canRedo(history)).toBe(true);

    history = commit(history, { value: 3 });
    expect(canRedo(history)).toBe(false);
    expect(history.future).toHaveLength(0);
  });

  it('mantiene un maximo de 50 pasos', () => {
    let history = createHistory({ value: 0 });
    for (let index = 1; index <= HISTORY_LIMIT + 20; index += 1) {
      history = commit(history, { value: index });
    }
    expect(history.past).toHaveLength(HISTORY_LIMIT);
    expect(history.present).toEqual({ value: HISTORY_LIMIT + 20 });
  });
});
