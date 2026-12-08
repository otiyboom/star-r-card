import React, { useEffect, useRef } from 'react';
import type { CardData } from '../types';
import { SafeImage } from './SafeImage';

interface BadgeRendererProps {
  card: CardData;
  size?: number;
}

/**
 * 马口铁徽章原型：圆形裁切 + 金属包边 + 凸面明暗 + 指针扫光
 */
export const BadgeRenderer: React.FC<BadgeRendererProps> = ({ card, size = 360 }) => {
  // 徽章形态的立绘布局：与卡面布局隔离，未配置时保持默认
  const badgeLayout = card.characterLayout?.badge;
  const tiltRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rafId = useRef(0);

  useEffect(() => {
    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.08;
      current.current.y += (target.current.y - current.current.y) * 0.08;
      const node = tiltRef.current;
      if (node) {
        node.style.setProperty('--tilt-x', `${(-current.current.y * 12).toFixed(2)}deg`);
        node.style.setProperty('--tilt-y', `${(current.current.x * 14).toFixed(2)}deg`);
        node.style.setProperty('--pointer-x', `${((current.current.x * 0.5 + 0.5) * 100).toFixed(1)}%`);
        node.style.setProperty('--pointer-y', `${((current.current.y * 0.5 + 0.5) * 100).toFixed(1)}%`);
        node.style.setProperty('--raw-x', current.current.x.toFixed(3));
        node.style.setProperty('--raw-y', current.current.y.toFixed(3));
      }
      rafId.current = requestAnimationFrame(tick);
    };
    rafId.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    target.current.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    target.current.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleMouseLeave = () => {
    target.current.x = 0;
    target.current.y = 0;
  };

  return (
    <div
      ref={tiltRef}
      className="tin-badge-tilt"
      style={{ width: size, height: size }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="tin-badge">
        <div className="tin-badge__face">
          <div className="tin-badge__wash" aria-hidden="true">
            <SafeImage src={card.characterImage} alt="" draggable={false} />
          </div>
          <div
            className="tin-badge__character"
            style={{
              '--char-x': `${badgeLayout?.x ?? 0}px`,
              '--char-y': `${badgeLayout?.y ?? 0}px`,
              '--char-scale': badgeLayout?.scale ?? 1,
              '--char-rotation': `${badgeLayout?.rotation ?? 0}deg`,
            } as React.CSSProperties}
          >
            <SafeImage src={card.characterImage} alt={card.name} draggable={false} />
          </div>
          <div className="tin-badge__vignette" />
          <div className="tin-badge__name">{card.name}</div>
        </div>
        <div className="tin-badge__flank" />
        <div className="tin-badge__dome" />
        <div className="tin-badge__gloss" />
        <div className="tin-badge__edge" />
      </div>

      <style>{`
        .tin-badge-tilt {
          --tilt-x: 0deg;
          --tilt-y: 0deg;
          --pointer-x: 50%;
          --pointer-y: 50%;
          --raw-x: 0;
          --raw-y: 0;
          flex: 0 0 auto;
          perspective: 900px;
        }
        .tin-badge {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          transform-style: preserve-3d;
          transform: rotateX(calc(var(--tilt-x) + 6deg)) rotateY(calc(var(--tilt-y) - 8deg));
          transition: transform 700ms cubic-bezier(0.2, 0.85, 0.3, 1);
          box-shadow:
            0 40px 60px -26px rgba(0, 0, 0, 0.85),
            0 14px 26px -8px rgba(0, 0, 0, 0.5),
            0 0 0 1px rgba(9, 14, 22, 0.6);
        }
        /* 穹顶侧壁反光：沿圆边的柔白弧光，只在左上方可见（对应实拍的高光侧） */
        .tin-badge__flank {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          pointer-events: none;
          box-shadow:
            inset 0 0 38px 15px rgba(255, 255, 255, 0.42),
            inset 0 0 6px 2px rgba(255, 255, 255, 0.52);
          -webkit-mask-image: linear-gradient(112deg, #000 8%, rgba(0, 0, 0, 0.5) 50%, transparent 70%);
          mask-image: linear-gradient(112deg, #000 8%, rgba(0, 0, 0, 0.5) 50%, transparent 70%);
          mix-blend-mode: screen;
        }
        /* 边缘：发丝级亮线 + 外侧暗描边，不做金属环 */
        .tin-badge__edge {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          pointer-events: none;
          box-shadow:
            0 0 0 1px rgba(20, 28, 40, 0.28),
            inset 0 1px 2px rgba(255, 255, 255, 0.5),
            inset 0 -1px 2px rgba(255, 255, 255, 0.18);
        }
        /* 折边反光：2px 半透明银色细环，亮度沿圆周变化 */
        .tin-badge__edge::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 50%;
          padding: 3px;
          background: conic-gradient(
            from 200deg,
            rgba(255, 255, 255, 0.78),
            rgba(186, 196, 208, 0.22) 12%,
            rgba(255, 255, 255, 0.66) 24%,
            rgba(148, 158, 172, 0.26) 38%,
            rgba(255, 255, 255, 0.58) 50%,
            rgba(168, 178, 192, 0.24) 64%,
            rgba(255, 255, 255, 0.66) 78%,
            rgba(176, 186, 198, 0.26) 90%,
            rgba(255, 255, 255, 0.78)
          );
          -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
          mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 3px));
          mix-blend-mode: screen;
          opacity: 0.95;
        }
        /* 图案区：印刷铺满整个圆，只在最外缘留出发丝级边线 */
        .tin-badge__face {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          overflow: hidden;
          background: radial-gradient(circle at 50% 38%, #2b4c6e, #0b1320 78%);
        }
        .tin-badge__wash,
        .tin-badge__character {
          position: absolute;
          inset: 0;
        }
        /* 背景泛色：同一张立绘放大模糊，作为底色 */
        .tin-badge__wash {
          transform: scale(1.3);
          filter: blur(14px) saturate(1.25) brightness(0.85);
          opacity: 0.7;
        }
        .tin-badge__wash img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 22%;
        }
        /* 立绘：按原生尺寸绘制，不靠 transform 放大，避免位图发虚 */
        .tin-badge__character {
          display: flex;
          align-items: flex-end;
          justify-content: center;
          transform: translate3d(
            calc(var(--raw-x) * 7px + var(--char-x, 0px)),
            calc(var(--raw-y) * 6px + var(--char-y, 0px)),
            0
          );
        }
        .tin-badge__character img {
          display: block;
          /* 缩放走绘制尺寸，位移不影响清晰度 */
          width: calc(182% * var(--char-scale, 1));
          height: calc(182% * var(--char-scale, 1));
          object-fit: contain;
          object-position: bottom center;
          transform: rotate(var(--char-rotation, 0deg));
          transform-origin: bottom center;
          filter: drop-shadow(0 12px 18px rgba(0, 0, 0, 0.45));
        }
        /* 底部压暗，保证名字可读 */
        .tin-badge__vignette {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: linear-gradient(
            to top,
            rgba(6, 10, 18, 0.72) 0%,
            rgba(6, 10, 18, 0.22) 24%,
            transparent 46%
          );
          pointer-events: none;
        }
        .tin-badge__name {
          position: absolute;
          left: 0;
          right: 0;
          bottom: 40px;
          text-align: center;
          font-family: Georgia, 'Times New Roman', serif;
          font-style: italic;
          font-size: 30px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #fffaf0;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6), 0 0 18px rgba(255, 232, 178, 0.25);
          pointer-events: none;
        }
        /* 凸面：左上柔光 + 右下压暗，模拟球面鼓起 */
        .tin-badge__dome {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          pointer-events: none;
          background:
            radial-gradient(100% 85% at 30% 14%, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.08) 32%, transparent 54%),
            radial-gradient(120% 100% at 74% 112%, rgba(0, 0, 0, 0.5), transparent 62%);
          mix-blend-mode: soft-light;
          box-shadow:
            inset 0 2px 6px rgba(255, 255, 255, 0.3),
            inset 0 -20px 34px rgba(0, 0, 0, 0.32);
        }
        /* 扫光：跟随指针移动的高光带 */
        .tin-badge__gloss {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          pointer-events: none;
          background: linear-gradient(
            112deg,
            transparent 32%,
            rgba(255, 255, 255, 0.42) 43%,
            rgba(255, 255, 255, 0.1) 49%,
            transparent 62%
          );
          background-size: 250% 250%;
          background-position: var(--pointer-x) var(--pointer-y);
          mix-blend-mode: screen;
          opacity: 0.85;
        }
        @media (prefers-reduced-motion: reduce) {
          .tin-badge { transition-duration: 0.01ms; }
        }
      `}</style>
    </div>
  );
};
