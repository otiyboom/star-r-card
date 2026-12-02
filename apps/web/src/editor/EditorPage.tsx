import React, { useEffect } from 'react';
import { Toaster } from 'sonner';
import { useEditorState } from './useEditorState';
import { EditorTopbar } from './components/EditorTopbar';
import { CardStage } from './components/CardStage';
import { LayerPanel } from './components/LayerPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { ControlStyles } from './components/controls';

export const EditorPage: React.FC = () => {
  const editor = useEditorState();
  const { setSelection } = editor;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      setSelection({ type: 'none' });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSelection]);

  return (
    <main className="editor-page">
      <EditorTopbar
        projectName={editor.projectName}
        onProjectNameChange={editor.setProjectName}
        face={editor.face}
        onFaceChange={editor.setFace}
        zoom={editor.zoom}
        onZoomChange={editor.setZoom}
      />

      <div className="editor-workspace">
        <LayerPanel
          face={editor.face}
          selection={editor.selection}
          overrides={editor.overrides}
          onSelect={editor.setSelection}
          onToggleVisible={(layerId, visible) => editor.updateOverride(layerId, { visible })}
        />

        <CardStage
          card={editor.card}
          overrides={editor.overrides}
          face={editor.face}
          zoom={editor.zoom}
          onFaceChange={editor.setFace}
        />

        <InspectorPanel editor={editor} />
      </div>

      <ControlStyles />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: '#1c1d22',
            color: '#e8e8ec',
            border: '1px solid #34353c',
            fontFamily: 'inherit',
            fontSize: '12px',
          },
        }}
      />

      <style>{`
        .editor-page {
          width: 100%;
          height: 100dvh;
          overflow: hidden;
          display: grid;
          grid-template-rows: 56px minmax(0, 1fr);
          color: #d9d9de;
          background: #101114;
          font-family: var(--font-sans);
        }
        .editor-workspace {
          display: grid;
          grid-template-columns: 260px minmax(0, 1fr) 320px;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
        }
      `}</style>
    </main>
  );
};
