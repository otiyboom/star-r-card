import React, { useId } from 'react';
import { elementOptions } from '../defaults';
import type { CardData, LayerId, LayerOverrides, StarLevel } from '../types';
import { getLayerStyle, getTextStyle } from './rendererUtils';
import { SafeImage } from './SafeImage';

interface CardFrontProps {
  card: CardData;
  overrides: LayerOverrides;
}

interface LayerProps {
  id: LayerId;
  className: string;
  overrides: LayerOverrides;
  children?: React.ReactNode;
}

const Layer: React.FC<LayerProps> = ({ id, className, overrides, children }) => {
  const style = getLayerStyle(id, overrides);
  // 内联 transform 会覆盖类样式，这里补上景深的 translateZ 与指针视差
  if (style.transform) {
    style.transform = `translateZ(var(--layer-depth, 0px)) translate(calc(var(--raw-x, 0) * var(--parallax-x, 0) * 1px), calc(var(--raw-y, 0) * var(--parallax-y, 0) * 1px)) ${style.transform}`;
  }
  return (
    <div
      className={`editor-card__layer ${className}`}
      data-layer-id={id}
      style={style}
    >
      {children}
    </div>
  );
};

const rankByStars: Record<StarLevel, string> = { 1: 'B', 2: 'A', 3: 'S', 4: 'SR', 5: 'SSR' };

export const CardFront: React.FC<CardFrontProps> = ({ card, overrides }) => {
  const element = elementOptions.find((option) => option.id === card.badgesElement) ?? elementOptions[1];
  const starAlignment = card.starsAlign === 'left' ? 'flex-start' : card.starsAlign === 'right' ? 'flex-end' : 'center';
  const bottomPanelGradientId = useId().replace(/:/g, '');

  return (
    <div className="editor-front">
      {/* 卡牌截面厚板：z=-16px，倾斜时在贴边一侧露出深色卡边 */}
      <div className="editor-front__edge" />
      <Layer id="front.glow" className="editor-front__glow" overrides={overrides} />

      <div className="editor-front__clip">
        <Layer id="front.baseBorder" className="editor-front__base-border" overrides={overrides} />
        <Layer id="front.metalRim" className="editor-front__metal-rim" overrides={overrides} />
        <Layer id="front.innerFrame" className="editor-front__inner-frame" overrides={overrides} />
        <Layer id="front.bottomPanel" className="editor-front__bottom-panel" overrides={overrides}>
          {/* 顶边为向下凹陷的弧线（两端高、中间低），底部圆角 */}
          <svg
            className="editor-front__bottom-panel-arc"
            viewBox="0 0 296 150"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={bottomPanelGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1f273b" stopOpacity="0.88" />
                <stop offset="0.32" stopColor="#0a0e18" stopOpacity="0.98" />
                <stop offset="1" stopColor="#0a0e18" stopOpacity="0.98" />
              </linearGradient>
            </defs>
            <path
              d="M 0.75 0.75 Q 148 22.5 295.25 0.75 L 295.25 137 Q 295.25 149.25 283 149.25 L 13 149.25 Q 0.75 149.25 0.75 137 Z"
              fill={`url(#${bottomPanelGradientId})`}
              stroke="rgba(216, 180, 101, 0.9)"
              strokeWidth="1"
            />
          </svg>
        </Layer>
        <Layer id="front.innerFrameFront" className="editor-front__inner-frame-front" overrides={overrides} />

        <Layer id="front.bgImage" className="editor-front__bg-image" overrides={overrides}>
          <SafeImage src={card.characterImage} alt="" draggable={false} />
        </Layer>
        <Layer id="front.bgDots" className="editor-front__bg-dots" overrides={overrides} />

        <Layer id="front.graffiti" className="editor-front__graffiti" overrides={overrides}>
          {card.graffiti.kind === 'image' ? (
            <SafeImage src={card.graffiti.src} alt="涂鸦" draggable={false} />
          ) : (
            <span style={getTextStyle(card.textStyles.graffiti)}>{card.graffiti.text}</span>
          )}
        </Layer>

        <Layer id="front.character" className="editor-front__character" overrides={overrides}>
          <SafeImage src={card.characterImage} alt={card.name} draggable={false} />
        </Layer>
        <Layer id="front.pet" className="editor-front__pet" overrides={overrides}>
          <SafeImage src={card.petImage ?? '/assets/genshin/geo-element.png'} alt="小动物占位" draggable={false} />
        </Layer>

        <Layer id="front.holoA" className="editor-front__holo-a" overrides={overrides} />
        <Layer id="front.holoB" className="editor-front__holo-b" overrides={overrides} />
        <Layer id="front.leaves" className="editor-front__leaves" overrides={overrides}>
          <i /><i /><i /><i />
        </Layer>
        <Layer id="front.glare" className="editor-front__glare" overrides={overrides} />

        <Layer id="front.info" className="editor-front__info" overrides={overrides}>
          <div className="editor-front__stars" style={{ justifyContent: starAlignment }} aria-label={`${card.stars} 星`}>
            {Array.from({ length: card.stars }, (_, index) => <span key={index}>★</span>)}
          </div>
          <div className="editor-front__prefix" style={getTextStyle(card.textStyles.prefix)}>「{card.prefix}」</div>
          <div className="editor-front__name" style={getTextStyle(card.textStyles.name)}>{card.name}</div>
          <p className="editor-front__quote" style={getTextStyle(card.textStyles.quote)}>“{card.quote}”</p>
        </Layer>

        <Layer id="front.badges" className="editor-front__badges" overrides={overrides}>
          <div className="editor-front__rank-badge">{rankByStars[card.stars]}</div>
          <div className="editor-front__element-badge">
            <span className="editor-front__element-icon" style={{ backgroundColor: card.badgesLogoBg }}>
              <SafeImage src={element.icon} alt="" draggable={false} />
            </span>
            <span>{element.label}</span>
          </div>
        </Layer>
      </div>

      <style>{`
        .editor-front { position: absolute; inset: 0; transform-style: preserve-3d; }
        .editor-front__edge {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          background: linear-gradient(135deg, #59647c 0%, #2b3346 40%, #0b0f17 100%);
          transform: translateZ(-16px);
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          pointer-events: none;
        }
        .editor-front__clip {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          background: #111722;
          transform-style: preserve-3d;
          /* 注意：overflow / isolation 会使子层 3D 变换扁平化，圆角裁剪改由各图层自身的 border-radius 承担 */
        }
        .editor-front__glow {
          inset: 3px;
          z-index: -1;
          border-radius: 26px;
          opacity: calc(var(--layer-intensity, 1) * 0.72);
          background: radial-gradient(ellipse at 50% 45%, rgba(231, 190, 104, 0.48), rgba(68, 90, 133, 0.2) 58%, transparent 75%);
          filter: blur(18px);
          box-shadow: 0 0 42px rgba(221, 177, 88, 0.3);
        }
        .editor-front__base-border {
          inset: 0;
          z-index: 0;
          border: 4px solid #282f3d;
          border-radius: 24px;
          background: #121824;
          box-shadow: inset 0 0 0 2px #0b0f18, calc(var(--raw-x, 0) * -22px) calc(20px + var(--raw-y, 0) * -16px) 45px rgba(0, 0, 0, 0.6);
        }
        .editor-front__metal-rim {
          inset: 5px;
          z-index: 1;
          --layer-depth: 3px;
          border: 2px solid #b8924f;
          border-radius: 20px;
          box-shadow: inset 0 0 9px rgba(255, 221, 141, 0.24), 0 0 12px rgba(221, 177, 88, 0.18);
          filter: brightness(calc(0.65 + var(--layer-intensity, 1) * 0.65));
        }
        .editor-front__inner-frame {
          inset: 13px;
          z-index: 2;
          --layer-depth: 6px;
          border: 1px solid rgba(213, 180, 113, 0.6);
          border-radius: 15px;
          box-shadow: inset 0 0 20px rgba(0, 0, 0, 0.45);
        }
        .editor-front__bottom-panel {
          left: 14px;
          right: 14px;
          bottom: 14px;
          height: 150px;
          z-index: 9;
          --layer-depth: 56px;
          filter: drop-shadow(0 -10px 22px rgba(4, 7, 14, 0.55));
        }
        .editor-front__bottom-panel-arc {
          display: block;
          width: 100%;
          height: 100%;
        }
        .editor-front__inner-frame-front {
          inset: 18px;
          z-index: 4;
          --layer-depth: 10px;
          border: 1px solid rgba(244, 214, 148, 0.23);
          border-radius: 12px;
        }
        .editor-front__inner-frame-front::before,
        .editor-front__inner-frame-front::after {
          content: '';
          position: absolute;
          width: 28px;
          height: 28px;
          border-color: rgba(226, 191, 117, 0.8);
        }
        .editor-front__inner-frame-front::before { top: -1px; left: -1px; border-top: 2px solid; border-left: 2px solid; }
        .editor-front__inner-frame-front::after { right: -1px; bottom: -1px; border-right: 2px solid; border-bottom: 2px solid; }
        .editor-front__bg-image {
          inset: 7px;
          z-index: 5;
          --layer-depth: 14px;
          --parallax-x: -7;
          --parallax-y: -7;
          overflow: hidden;
          border-radius: 17px;
          transform-origin: center;
        }
        .editor-front__bg-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 18%;
          opacity: 0.25;
          transform: scale(1.45);
          filter: saturate(0.6) contrast(1.08);
        }
        .editor-front__bg-dots {
          inset: 7px;
          z-index: 6;
          --layer-depth: 16px;
          --parallax-x: -7;
          --parallax-y: -7;
          border-radius: 17px;
          background-image: radial-gradient(rgba(156, 176, 211, 0.18) 0.7px, transparent 0.8px);
          background-size: 6px 6px;
          mix-blend-mode: screen;
        }
        .editor-front__graffiti {
          top: 92px;
          left: 12px;
          right: 12px;
          z-index: 7;
          --layer-depth: 34px;
          transform-origin: top center;
        }
        .editor-front__graffiti span {
          display: block;
          text-transform: uppercase;
          text-shadow: 0 3px 16px rgba(0, 0, 0, 0.85);
        }
        .editor-front__graffiti img { display: block; width: 82px; filter: drop-shadow(0 4px 10px rgba(0,0,0,0.75)); }
        .editor-front__character {
          inset: 48px 15px 96px;
          z-index: 8;
          --layer-depth: 48px;
          --parallax-x: 5;
          --parallax-y: 4;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          transform-origin: center bottom;
        }
        .editor-front__character img {
          display: block;
          /* 素材画布为 2154x1320 宽画幅，按 2 倍原生尺寸绘制，避免 transform 放大导致位图发虚 */
          width: 200%;
          height: 200%;
          object-fit: contain;
          object-position: bottom center;
          filter: drop-shadow(0 16px 22px rgba(0, 0, 0, 0.58));
        }
        .editor-front__pet {
          right: 34px;
          bottom: 172px;
          z-index: 9;
          --layer-depth: 60px;
          width: 52px;
          height: 52px;
          transform-origin: center;
        }
        .editor-front__pet img { width: 100%; height: 100%; object-fit: contain; }
        .editor-front__holo-a,
        .editor-front__holo-b {
          inset: 7px;
          border-radius: 17px;
          mix-blend-mode: color-dodge;
        }
        .editor-front__holo-a {
          z-index: 6;
          --layer-depth: 22px;
          background: linear-gradient(145deg, transparent 5%, rgba(255, 99, 92, 0.25) 20%, rgba(255, 212, 94, 0.32) 35%, rgba(88, 220, 178, 0.25) 50%, rgba(92, 158, 255, 0.3) 65%, rgba(199, 113, 255, 0.24) 80%, transparent 95%);
          background-size: 240% 240%;
          background-position: var(--pointer-x) var(--pointer-y);
        }
        .editor-front__holo-b {
          z-index: 11;
          --layer-depth: 62px;
          background: linear-gradient(-35deg, transparent 24%, rgba(255, 219, 131, 0.1) 45%, rgba(255, 250, 220, 0.24) 50%, rgba(255, 219, 131, 0.1) 55%, transparent 76%);
          background-size: 280% 280%;
          background-position: calc(100% - var(--pointer-x)) calc(100% - var(--pointer-y));
        }
        .editor-front__leaves { inset: 0; z-index: 12; --layer-depth: 66px; }
        .editor-front__leaves i {
          position: absolute;
          width: 9px;
          height: 18px;
          border-radius: 90% 0 90% 0;
          background: linear-gradient(135deg, #ffe0a0, #a67b35);
          box-shadow: 0 0 8px rgba(241, 197, 104, 0.5);
          animation: editorLeafDrift 4s ease-in-out infinite;
        }
        .editor-front__leaves i:nth-child(1) { top: 124px; left: 42px; transform: rotate(28deg); }
        .editor-front__leaves i:nth-child(2) { top: 202px; right: 46px; transform: rotate(74deg); animation-delay: -1s; }
        .editor-front__leaves i:nth-child(3) { top: 292px; left: 52px; transform: rotate(-36deg); animation-delay: -2.4s; }
        .editor-front__leaves i:nth-child(4) { top: 82px; right: 94px; width: 6px; height: 12px; animation-delay: -3.1s; }
        @keyframes editorLeafDrift { 50% { translate: 5px 16px; rotate: 24deg; } }
        .editor-front__glare {
          inset: 7px;
          z-index: 13;
          --layer-depth: 74px;
          border-radius: 17px;
          opacity: calc(var(--layer-intensity, 1) * 0.65);
          background: radial-gradient(circle at var(--pointer-x) var(--pointer-y), rgba(255,255,255,0.42), rgba(255,255,255,0.09) 30%, transparent 64%);
          mix-blend-mode: overlay;
        }
        .editor-front__info {
          left: 27px;
          right: 27px;
          bottom: 28px;
          z-index: 14;
          --layer-depth: 82px;
          text-shadow: 0 2px 9px rgba(0, 0, 0, 0.85);
        }
        .editor-front__stars { display: flex; gap: 3px; margin-bottom: 8px; color: #ffc83b; font-size: 16px; line-height: 1; }
        .editor-front__stars span { text-shadow: 0 0 9px rgba(255, 190, 0, 0.7); }
        .editor-front__prefix { margin-bottom: 4px; }
        .editor-front__name { margin-bottom: 8px; }
        .editor-front__quote { max-width: 256px; margin: 0 auto; overflow-wrap: anywhere; }
        .editor-front__badges {
          top: 16px;
          left: 16px;
          z-index: 15;
          --layer-depth: 90px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 7px;
        }
        .editor-front__rank-badge,
        .editor-front__element-badge {
          border: 1px solid rgba(255, 231, 174, 0.38);
          background: rgba(11, 16, 27, 0.76);
          box-shadow: 0 5px 16px rgba(0, 0, 0, 0.35), inset 0 1px rgba(255,255,255,0.08);
          backdrop-filter: blur(8px);
        }
        .editor-front__rank-badge {
          min-width: 48px;
          padding: 5px 9px;
          border-radius: 8px;
          color: #f6d88f;
          font-family: Georgia, 'Times New Roman', serif;
          font-size: 17px;
          font-weight: 700;
          line-height: 1;
          letter-spacing: 0.04em;
          text-align: center;
        }
        .editor-front__element-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 4px 8px 4px 4px;
          border-radius: 10px;
          color: #ece7db;
          font-size: 11px;
        }
        .editor-front__element-icon {
          display: grid;
          place-items: center;
          width: 27px;
          height: 27px;
          border: 1px solid rgba(240, 208, 133, 0.55);
          border-radius: 50%;
        }
        .editor-front__element-icon img { width: 18px; height: 18px; object-fit: contain; }
        @media (prefers-reduced-motion: reduce) {
          .editor-front__leaves i { animation: none; }
        }
      `}</style>
    </div>
  );
};
