import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { getLayersForSide, layerGroups } from '../layerRegistry';
import type { CardSide, EditorSelection, LayerId, LayerOverrides } from '../types';
import { CollapsibleSection } from './controls';
import { getLayerValues } from './rendererUtils';

interface LayerPanelProps {
  face: CardSide;
  selection: EditorSelection;
  overrides: LayerOverrides;
  onSelect: (selection: EditorSelection) => void;
  onToggleVisible: (layerId: LayerId, visible: boolean) => void;
}

export const LayerPanel: React.FC<LayerPanelProps> = ({
  face,
  selection,
  overrides,
  onSelect,
  onToggleVisible,
}) => {
  const layers = getLayersForSide(face);

  return (
    <aside className="layer-panel" aria-label="图层面板">
      <div className="editor-panel-header">
        <span>图层</span>
        <small>{face === 'front' ? '正面' : '背面'} · {layers.length}</small>
      </div>

      <div className="layer-panel__scroll">
        <button
          type="button"
          className={`layer-panel__card-info ${selection.type === 'card' ? 'is-active' : ''}`}
          aria-pressed={selection.type === 'card'}
          onClick={() => onSelect({ type: 'card' })}
        >
          <span className="layer-panel__card-icon" aria-hidden="true" />
          卡片信息
        </button>

        {layerGroups.map((group) => {
          const groupLayers = layers.filter((layer) => layer.group === group.id);
          if (!groupLayers.length) return null;
          return (
            <CollapsibleSection
              key={group.id}
              title={group.label}
              meta={String(groupLayers.length)}
              className="layer-panel__group"
            >
              {groupLayers.map((layer) => {
                const selected = selection.type === 'layer' && selection.layerId === layer.id;
                const visible = getLayerValues(layer.id, overrides).visible;
                return (
                  <div
                    key={layer.id}
                    className={`layer-row ${selected ? 'is-active' : ''}`}
                    data-layer-row={layer.id}
                  >
                    <button
                      type="button"
                      className="layer-row__select"
                      aria-pressed={selected}
                      onClick={() => onSelect({ type: 'layer', layerId: layer.id })}
                    >
                      {layer.name}
                    </button>
                    <button
                      type="button"
                      className={`layer-row__eye ${visible ? '' : 'is-off'}`}
                      aria-label={`${visible ? '隐藏' : '显示'}${layer.name}`}
                      aria-pressed={!visible}
                      onClick={() => onToggleVisible(layer.id, !visible)}
                    >
                      {visible ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>
                  </div>
                );
              })}
            </CollapsibleSection>
          );
        })}
      </div>

      <style>{`
        .layer-panel {
          display: flex;
          flex-direction: column;
          min-width: 0;
          min-height: 0;
          overflow: hidden;
          border-right: 1px solid #2b2d33;
          background: #17181c;
          color: #d9d9de;
        }
        .layer-panel__scroll { flex: 1; min-height: 0; overflow: auto; padding: 10px 10px 20px; }
        .layer-panel__card-info {
          display: flex;
          align-items: center;
          width: 100%;
          gap: 10px;
          margin-bottom: 12px;
          padding: 9px 10px;
          border: 1px solid #2d2e35;
          border-radius: 8px;
          color: #c9cad0;
          background: #1c1d22;
          font-size: 12px;
          font-weight: 500;
          text-align: left;
          transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
        }
        .layer-panel__card-info:hover { border-color: #3d3e46; color: #eeeeF1; }
        .layer-panel__card-info.is-active {
          border-color: rgba(214,175,105,0.45);
          color: #f3e4bd;
          background: #25231f;
        }
        .layer-panel__card-icon {
          width: 12px;
          height: 14px;
          border: 1px solid currentColor;
          border-radius: 2px;
          opacity: 0.8;
        }
        .layer-panel__group .collapsible__trigger { height: 30px; }
        .layer-panel__group .collapsible__content { padding: 2px 0 8px; }
        .layer-row {
          display: flex;
          align-items: center;
          height: 28px;
          margin: 1px 0;
          border-radius: 6px;
          color: #a9aab2;
        }
        .layer-row:hover { background: #1e1f24; }
        .layer-row.is-active { color: #f0e3c2; background: #26241f; box-shadow: inset 2px 0 #c69d4f; }
        .layer-row__select {
          flex: 1;
          min-width: 0;
          height: 100%;
          padding: 0 8px 0 30px;
          overflow: hidden;
          color: inherit;
          font-size: 11px;
          text-align: left;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .layer-row__eye {
          display: grid;
          place-items: center;
          width: 26px;
          height: 26px;
          margin-right: 4px;
          border-radius: 5px;
          color: #8a8b93;
        }
        .layer-row__eye:hover { color: #e6d7b2; background: #2a2b31; }
        .layer-row__eye.is-off { color: #4e4f57; }
      `}</style>
    </aside>
  );
};
