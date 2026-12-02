import type { CardData, LayerOverrides } from './types';

export const HISTORY_LIMIT = 50;

export interface EditorSnapshot {
  card: CardData;
  overrides: LayerOverrides;
}

export interface EditorHistory {
  past: EditorSnapshot[];
  present: EditorSnapshot;
  future: EditorSnapshot[];
}

export const createHistory = (present: EditorSnapshot): EditorHistory => ({
  past: [],
  present,
  future: [],
});

export const commitHistory = (history: EditorHistory, next: EditorSnapshot): EditorHistory => {
  if (next === history.present) return history;
  return {
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
  };
};

export const undoHistory = (history: EditorHistory): EditorHistory => {
  const previous = history.past.at(-1);
  if (!previous) return history;
  return {
    past: history.past.slice(0, -1),
    present: previous,
    future: [history.present, ...history.future].slice(0, HISTORY_LIMIT),
  };
};

export const redoHistory = (history: EditorHistory): EditorHistory => {
  const next = history.future[0];
  if (!next) return history;
  return {
    past: [...history.past, history.present].slice(-HISTORY_LIMIT),
    present: next,
    future: history.future.slice(1),
  };
};
