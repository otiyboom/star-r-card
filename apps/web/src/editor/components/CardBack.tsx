import React from 'react';
import type { CardData, LayerId, LayerOverrides } from '../types';
import { getLayerStyle, getTextStyle } from './rendererUtils';
import { SafeImage } from './SafeImage';

interface CardBackProps {
  card: CardData;
  overrides: LayerOverrides;
}

interface LayerProps {
  id: LayerId;
  className: string;
  overrides: LayerOverrides;
  children?: React.ReactNode;
}

const Layer: React.FC<LayerProps> = ({ id, className, overrides, children }) => (
  <div
    className={`editor-card__layer ${className}`}
    data-layer-id={id}
    style={getLayerStyle(id, overrides)}
  >
    {children}
  </div>
);

export const CardBack: React.FC<CardBackProps> = ({ card, overrides }) => {
  return (
    <div className="editor-back">
      <Layer id="back.glow" className="editor-back__glow" overrides={overrides} />

      <div className="editor-back__clip">
        <Layer id="back.baseRings" className="editor-back__base-rings" overrides={overrides} />
        <Layer id="back.goldRim" className="editor-back__gold-rim" overrides={overrides} />
        <Layer id="back.ornaments" className="editor-back__ornaments" overrides={overrides} />
        <Layer id="back.innerLine" className="editor-back__inner-line" overrides={overrides} />

        <Layer id="back.emblem" className="editor-back__emblem" overrides={overrides}>
          <Layer id="back.logo" className="editor-back__logo" overrides={overrides}>
            <SafeImage src={card.backLogoImage} alt="蒙德徽记" draggable={false} />
          </Layer>
          <Layer id="back.logoSub" className="editor-back__logo-sub" overrides={overrides}>
            <SafeImage src={card.backLogoSubImage} alt="Genshin Impact" draggable={false} />
          </Layer>
        </Layer>
        <Layer id="back.logoGlow" className="editor-back__logo-glow" overrides={overrides} />

        <Layer id="back.avatar" className="editor-back__avatar" overrides={overrides}>
          <SafeImage src={card.backAvatarImage} alt={`${card.name}头像`} draggable={false} />
        </Layer>
        <Layer id="back.quote" className="editor-back__quote" overrides={overrides}>
          <p style={getTextStyle(card.textStyles.backQuote)}>“{card.quote}”</p>
        </Layer>
        <Layer id="back.infoBar" className="editor-back__info-bar" overrides={overrides} />
        <Layer id="back.glare" className="editor-back__glare" overrides={overrides} />
        <Layer id="back.goldSheen" className="editor-back__gold-sheen" overrides={overrides} />
      </div>

      <style>{`
        .editor-back { position: absolute; inset: 0; }
        .editor-back__clip {
          position: absolute;
          inset: 0;
          overflow: hidden;
          border-radius: 24px;
          background: #0d1422;
          isolation: isolate;
        }
        .editor-back__glow {
          inset: 2px;
          z-index: -1;
          border-radius: 26px;
          opacity: calc(var(--layer-intensity, 1) * 0.68);
          background: radial-gradient(ellipse, rgba(216, 177, 94, 0.42), rgba(45, 66, 102, 0.22) 58%, transparent 76%);
          filter: blur(19px);
          box-shadow: 0 0 44px rgba(217, 177, 91, 0.24);
        }
        .editor-back__base-rings {
          inset: 0;
          z-index: 0;
          border: 4px solid #27344a;
          border-radius: 24px;
          background: #0e1625;
          box-shadow: inset 0 0 0 2px #080e18, 0 22px 48px rgba(0,0,0,0.5);
        }
        .editor-back__base-rings::after {
          content: '';
          position: absolute;
          inset: 4px;
          border: 1px solid rgba(118, 143, 177, 0.42);
          border-radius: 18px;
        }
        .editor-back__gold-rim {
          inset: 9px;
          z-index: 1;
          border: 2px solid #c39a4d;
          border-radius: 17px;
          box-shadow: inset 0 0 14px rgba(233, 199, 123, 0.16), 0 0 12px rgba(217, 177, 91, 0.15);
          filter: brightness(calc(0.6 + var(--layer-intensity, 1) * 0.7));
        }
        .editor-back__ornaments {
          inset: 12px;
          z-index: 2;
          overflow: hidden;
          border-radius: 14px;
          background-color: #111c30;
          background-image:
            repeating-conic-gradient(from 0deg at 50% 42%, transparent 0deg 14deg, rgba(210, 176, 99, 0.09) 14deg 15deg, transparent 15deg 28deg),
            radial-gradient(circle at 50% 42%, rgba(61, 79, 112, 0.32), transparent 47%),
            url('/assets/genshin/card-bg.png');
          background-size: auto, auto, cover;
          background-position: center;
          background-blend-mode: screen, normal, luminosity;
        }
        .editor-back__ornaments::before,
        .editor-back__ornaments::after {
          content: '';
          position: absolute;
          width: 130px;
          height: 130px;
          border: 1px solid rgba(209, 175, 99, 0.2);
          border-radius: 50%;
        }
        .editor-back__ornaments::before { top: -74px; left: -68px; box-shadow: 0 0 0 12px rgba(209,175,99,0.04), 0 0 0 25px rgba(209,175,99,0.03); }
        .editor-back__ornaments::after { right: -68px; bottom: -74px; box-shadow: 0 0 0 12px rgba(209,175,99,0.04), 0 0 0 25px rgba(209,175,99,0.03); }
        .editor-back__inner-line {
          inset: 20px;
          z-index: 3;
          border: 1px solid rgba(220, 187, 114, 0.48);
          border-radius: 10px;
        }
        .editor-back__inner-line::before,
        .editor-back__inner-line::after {
          content: '◆';
          position: absolute;
          color: #c6a059;
          font-size: 13px;
          text-shadow: 0 0 8px rgba(221,183,100,0.5);
        }
        .editor-back__inner-line::before { top: -8px; left: -7px; }
        .editor-back__inner-line::after { right: -7px; bottom: -8px; }
        .editor-back__emblem {
          top: 100px;
          left: 62px;
          z-index: 4;
          width: 200px;
          height: 200px;
          border: 4px double #caa456;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(244,240,225,0.96) 0 48%, rgba(224,214,184,0.9) 49% 57%, #172239 59% 68%, #b28c47 69% 70%, #111a2b 72%);
          box-shadow: 0 0 0 7px rgba(10,16,28,0.62), 0 0 0 8px rgba(202,164,86,0.48), inset 0 0 24px rgba(0,0,0,0.42);
        }
        .editor-back__logo {
          top: 33px;
          left: 48px;
          z-index: 5;
          width: 96px;
          height: 88px;
          transform-origin: center;
        }
        .editor-back__logo img { width: 100%; height: 100%; object-fit: contain; filter: drop-shadow(0 3px 5px rgba(0,0,0,0.45)); }
        .editor-back__logo-sub {
          left: 35px;
          bottom: 28px;
          z-index: 6;
          width: 122px;
          transform-origin: center;
        }
        .editor-back__logo-sub img { display: block; width: 100%; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.7)); }
        .editor-back__logo-glow {
          top: 86px;
          left: 48px;
          z-index: 7;
          width: 228px;
          height: 228px;
          border-radius: 50%;
          opacity: calc(var(--layer-intensity, 1) * 0.6);
          background: radial-gradient(circle, rgba(255,224,151,0.32), transparent 68%);
          mix-blend-mode: screen;
        }
        .editor-back__avatar {
          left: 33px;
          bottom: 48px;
          z-index: 8;
          width: 52px;
          height: 52px;
          overflow: hidden;
          border: 2px solid #d2ac5b;
          border-radius: 50%;
          background: #111a2b;
          box-shadow: 0 0 0 4px rgba(11,18,30,0.75), 0 0 12px rgba(211,172,91,0.3);
          transform-origin: center;
        }
        .editor-back__avatar img { width: 100%; height: 100%; object-fit: cover; }
        .editor-back__quote {
          left: 101px;
          right: 28px;
          bottom: 47px;
          z-index: 9;
          min-height: 54px;
          display: flex;
          align-items: center;
        }
        .editor-back__quote p { width: 100%; overflow-wrap: anywhere; text-shadow: 0 2px 6px #070c15; }
        .editor-back__info-bar {
          left: 21px;
          right: 21px;
          bottom: 28px;
          z-index: 10;
          height: 91px;
          border: 1px solid rgba(196, 157, 80, 0.56);
          border-radius: 15px;
          background: rgba(9, 15, 27, 0.15);
          box-shadow: inset 0 0 22px rgba(5,9,17,0.24);
        }
        .editor-back__glare {
          inset: 12px;
          z-index: 11;
          border-radius: 14px;
          opacity: calc(var(--layer-intensity, 1) * 0.52);
          background: radial-gradient(circle at var(--pointer-x) var(--pointer-y), rgba(255,255,255,0.36), transparent 58%);
          mix-blend-mode: overlay;
        }
        .editor-back__gold-sheen {
          inset: 12px;
          z-index: 12;
          border-radius: 14px;
          opacity: calc(var(--layer-intensity, 1) * 0.55);
          background: linear-gradient(110deg, transparent 25%, rgba(255,226,154,0.08) 40%, rgba(255,240,193,0.38) 49%, rgba(255,226,154,0.08) 58%, transparent 75%);
          background-size: 260% 100%;
          background-position: calc(100% - var(--pointer-x)) center;
          mix-blend-mode: screen;
        }
      `}</style>
    </div>
  );
};
