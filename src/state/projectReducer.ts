import { commit, createHistory, redo, undo, type HistoryState } from '../model/history';
import type { Project } from '../model/project';

export interface AppState {
  history: HistoryState<Project>;
  selectedId: string | null;
}

export type Action =
  | { type: 'apply'; updater: (project: Project) => Project; coalesceKey?: string; coalesceWindowMs?: number }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'select'; id: string | null }
  | { type: 'reset'; project: Project };

export function createInitialState(project: Project): AppState {
  return { history: createHistory(project), selectedId: null };
}

function keepSelection(selectedId: string | null, project: Project): string | null {
  if (!selectedId) {
    return null;
  }
  return project.layers.some((layer) => layer.id === selectedId) ? selectedId : null;
}

export function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'apply': {
      const next = action.updater(state.history.present);
      const history = commit(state.history, next, {
        coalesceKey: action.coalesceKey,
        coalesceWindowMs: action.coalesceWindowMs
      });
      return { ...state, history, selectedId: keepSelection(state.selectedId, next) };
    }
    case 'undo': {
      const history = undo(state.history);
      return { ...state, history, selectedId: keepSelection(state.selectedId, history.present) };
    }
    case 'redo': {
      const history = redo(state.history);
      return { ...state, history, selectedId: keepSelection(state.selectedId, history.present) };
    }
    case 'select':
      return { ...state, selectedId: action.id };
    case 'reset':
      return createInitialState(action.project);
    default:
      return state;
  }
}
