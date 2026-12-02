import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { ArrowLeft, Redo2, Undo2 } from 'lucide-react';
import type { CardSide, ZoomLevel } from '../types';

interface EditorTopbarProps {
  projectName: string;
  onProjectNameChange: (name: string) => void;
  face: CardSide;
  onFaceChange: (face: CardSide) => void;
  zoom: ZoomLevel;
  onZoomChange: (zoom: ZoomLevel) => void;
}

const zoomOptions: ZoomLevel[] = [50, 75, 100, 125, 150];

export const EditorTopbar: React.FC<EditorTopbarProps> = ({
  projectName,
  onProjectNameChange,
  face,
  onFaceChange,
  zoom,
  onZoomChange,
}) => {
  const [draftName, setDraftName] = useState(projectName);

  return (
    <header className="editor-topbar">
      <div className="editor-topbar__left">
        <Link to="/manage" className="editor-topbar__back">
          <ArrowLeft size={15} />
          返回
        </Link>
        <span className="editor-topbar__divider" />
        <label className="editor-topbar__project">
          <span className="sr-only">项目名</span>
          <input
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            onBlur={() => onProjectNameChange(draftName)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur();
            }}
            aria-label="项目名"
            spellCheck={false}
          />
          <span>项目</span>
        </label>
      </div>

      <div className="editor-topbar__center">
        <div className="editor-topbar__history" aria-label="历史操作">
          <button type="button" disabled title="撤销（后续接入）"><Undo2 size={16} /></button>
          <button type="button" disabled title="重做（后续接入）"><Redo2 size={16} /></button>
        </div>
        <ToggleGroup.Root
          type="single"
          className="editor-segmented"
          value={face}
          onValueChange={(value) => value && onFaceChange(value as CardSide)}
          aria-label="卡牌正反面"
        >
          <ToggleGroup.Item value="front">正面</ToggleGroup.Item>
          <ToggleGroup.Item value="back">背面</ToggleGroup.Item>
        </ToggleGroup.Root>
      </div>

      <div className="editor-topbar__right">
        <span className="editor-topbar__zoom-label">缩放</span>
        <ToggleGroup.Root
          type="single"
          className="editor-segmented editor-segmented--zoom"
          value={String(zoom)}
          onValueChange={(value) => value && onZoomChange(Number(value) as ZoomLevel)}
          aria-label="画布缩放"
        >
          {zoomOptions.map((option) => (
            <ToggleGroup.Item key={option} value={String(option)}>{option}%</ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      </div>

      <style>{`
        .editor-topbar {
          position: relative;
          z-index: 10;
          display: grid;
          grid-template-columns: minmax(250px, 1fr) auto minmax(390px, 1fr);
          align-items: center;
          height: 56px;
          padding: 0 16px;
          border-bottom: 1px solid #2b2d33;
          background: #141519;
          color: #d9d9de;
          font-family: var(--font-sans);
        }
        .editor-topbar button, .editor-topbar input { font-family: inherit; }
        .editor-topbar__left, .editor-topbar__center, .editor-topbar__right { display: flex; align-items: center; }
        .editor-topbar__left { min-width: 0; gap: 14px; }
        .editor-topbar__center { gap: 14px; }
        .editor-topbar__right { justify-content: flex-end; gap: 10px; }
        .editor-topbar__back {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 9px;
          border-radius: 7px;
          color: #a8a8b0;
          font-size: 12px;
          transition: color 150ms ease, background 150ms ease;
        }
        .editor-topbar__back:hover { color: #f3e4bd; background: #202126; }
        .editor-topbar__divider { width: 1px; height: 20px; background: #303138; }
        .editor-topbar__project { display: flex; align-items: center; min-width: 0; gap: 8px; }
        .editor-topbar__project input {
          width: min(180px, 18vw);
          min-width: 80px;
          padding: 6px 8px;
          border: 1px solid transparent;
          border-radius: 6px;
          outline: none;
          color: #f0f0f2;
          background: transparent;
          font-size: 13px;
          font-weight: 600;
        }
        .editor-topbar__project input:hover { border-color: #383a42; }
        .editor-topbar__project input:focus { border-color: #9b814d; background: #1c1d22; }
        .editor-topbar__project > span:last-child { color: #65666e; font-size: 10px; letter-spacing: 0.12em; }
        .editor-topbar__history { display: flex; gap: 3px; }
        .editor-topbar__history button {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 6px;
          color: #b8b8c0;
        }
        .editor-topbar__history button:disabled { color: #4d4e55; cursor: not-allowed; }
        .editor-segmented {
          display: inline-flex;
          align-items: center;
          gap: 2px;
          padding: 3px;
          border: 1px solid #303138;
          border-radius: 8px;
          background: #0f1013;
        }
        .editor-segmented > button {
          min-width: 52px;
          padding: 5px 10px;
          border-radius: 5px;
          color: #85868f;
          font-size: 11px;
          line-height: 1.2;
        }
        .editor-segmented > button[data-state='on'] {
          color: #f3e4bd;
          background: #2a2927;
          box-shadow: inset 0 0 0 1px rgba(214,175,105,0.18);
        }
        .editor-segmented--zoom > button { min-width: 43px; padding-inline: 6px; font-variant-numeric: tabular-nums; }
        .editor-topbar__zoom-label { color: #666770; font-size: 10px; }
        .sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        @media (max-width: 1100px) {
          .editor-topbar { grid-template-columns: minmax(180px, 1fr) auto minmax(320px, 1fr); padding-inline: 10px; }
          .editor-topbar__zoom-label, .editor-topbar__project > span:last-child { display: none; }
          .editor-segmented--zoom > button { min-width: 38px; font-size: 10px; }
        }
      `}</style>
    </header>
  );
};
