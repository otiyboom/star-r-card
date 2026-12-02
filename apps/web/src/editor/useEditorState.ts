import { useCallback, useMemo, useRef, useState } from 'react';
import { createDefaultEditorDoc } from './defaults';
import {
  commitHistory,
  createHistory,
  redoHistory,
  undoHistory,
  HISTORY_LIMIT,
  type EditorHistory,
  type EditorSnapshot,
} from './history';
import type {
  CardData,
  CardSide,
  EditorDoc,
  EditorSelection,
  LayerId,
  LayerOverride,
  ZoomLevel,
} from './types';

type CardUpdate = Partial<CardData> | ((card: CardData) => CardData);

export const useEditorState = () => {
  const [history, setHistory] = useState<EditorHistory>(() => {
    const doc = createDefaultEditorDoc();
    return createHistory({ card: doc.card, overrides: doc.overrides });
  });
  const [projectName, setProjectName] = useState(() => createDefaultEditorDoc().projectName);
  const [face, setFaceState] = useState<CardSide>('front');
  const [zoom, setZoom] = useState<ZoomLevel>(100);
  const [selection, setSelection] = useState<EditorSelection>({ type: 'card' });
  const gestureStart = useRef<EditorSnapshot | null>(null);

  const applySnapshotChange = useCallback((change: (present: EditorSnapshot) => EditorSnapshot) => {
    setHistory((current) => {
      const next = change(current.present);
      if (next === current.present) return current;
      if (gestureStart.current) {
        return { ...current, present: next, future: [] };
      }
      return commitHistory(current, next);
    });
  }, []);

  const updateCard = useCallback((update: CardUpdate) => {
    applySnapshotChange((present) => ({
      ...present,
      card: typeof update === 'function' ? update(present.card) : { ...present.card, ...update },
    }));
  }, [applySnapshotChange]);

  const updateOverride = useCallback((layerId: LayerId, patch: LayerOverride) => {
    applySnapshotChange((present) => ({
      ...present,
      overrides: {
        ...present.overrides,
        [layerId]: { ...present.overrides[layerId], ...patch },
      },
    }));
  }, [applySnapshotChange]);

  const resetLayer = useCallback((layerId: LayerId) => {
    applySnapshotChange((present) => {
      const overrides = { ...present.overrides };
      delete overrides[layerId];
      return { ...present, overrides };
    });
  }, [applySnapshotChange]);

  const beginGesture = useCallback(() => {
    if (!gestureStart.current) gestureStart.current = history.present;
  }, [history.present]);

  const endGesture = useCallback(() => {
    const start = gestureStart.current;
    gestureStart.current = null;
    if (!start) return;
    setHistory((current) => {
      if (current.present === start) return current;
      return {
        past: [...current.past, start].slice(-HISTORY_LIMIT),
        present: current.present,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    gestureStart.current = null;
    setHistory((current) => undoHistory(current));
  }, []);

  const redo = useCallback(() => {
    gestureStart.current = null;
    setHistory((current) => redoHistory(current));
  }, []);

  const setFace = useCallback((nextFace: CardSide) => {
    setFaceState(nextFace);
    setSelection((current) => (
      current.type === 'layer' && !current.layerId.startsWith(`${nextFace}.`)
        ? { type: 'card' }
        : current
    ));
  }, []);

  const doc: EditorDoc = useMemo(() => ({
    projectName,
    card: history.present.card,
    overrides: history.present.overrides,
  }), [projectName, history.present]);

  return {
    doc,
    card: history.present.card,
    overrides: history.present.overrides,
    projectName,
    face,
    zoom,
    selection,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    historyDepth: history.past.length,
    updateCard,
    updateOverride,
    resetLayer,
    setProjectName,
    setFace,
    setZoom,
    setSelection,
    beginGesture,
    endGesture,
    undo,
    redo,
  };
};
