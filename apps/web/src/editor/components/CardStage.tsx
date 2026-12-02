import React from 'react';
import type { CardData, CardSide, LayerOverrides, ZoomLevel } from '../types';
import { CardRenderer } from './CardRenderer';

interface CardStageProps {
  card: CardData;
  overrides: LayerOverrides;
  face: CardSide;
  zoom: ZoomLevel;
  onFaceChange: (face: CardSide) => void;
}

export const CardStage: React.FC<CardStageProps> = ({ card, overrides, face, zoom, onFaceChange }) => {
  return (
    <section className="card-stage" aria-label="卡牌预览画布">
      <div className="card-stage__center">
        <div
          className="card-stage__zoom"
          style={{ transform: `scale(${zoom / 100})` }}
          data-zoom={zoom}
        >
          <CardRenderer
            card={card}
            overrides={overrides}
            isFlipped={face === 'back'}
            onFlipChange={(flipped) => onFaceChange(flipped ? 'back' : 'front')}
          />
        </div>
      </div>
      <div className="card-stage__caption" aria-hidden="true">
        <span>324 × 530</span>
        <i />
        <span>点击翻面</span>
      </div>

      <style>{`
        .card-stage {
          position: relative;
          min-width: 0;
          min-height: 0;
          overflow: auto;
          background:
            radial-gradient(ellipse at center, transparent 35%, rgba(0,0,0,0.34) 100%),
            radial-gradient(circle, rgba(183,190,205,0.11) 0.8px, transparent 0.9px),
            #0d0e11;
          background-size: auto, 20px 20px, auto;
          scrollbar-color: #383a42 transparent;
          scrollbar-width: thin;
        }
        .card-stage__center {
          display: grid;
          place-items: center;
          width: max-content;
          height: max-content;
          min-width: 100%;
          min-height: 100%;
          padding: 62px;
        }
        .card-stage__zoom {
          width: 324px;
          height: 530px;
          transform-origin: center;
          transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .card-stage__caption {
          position: sticky;
          left: 50%;
          bottom: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: max-content;
          margin: -38px auto 0;
          color: #555760;
          font-size: 9px;
          letter-spacing: 0.1em;
          pointer-events: none;
        }
        .card-stage__caption i { width: 2px; height: 2px; border-radius: 50%; background: #776644; }
      `}</style>
    </section>
  );
};
