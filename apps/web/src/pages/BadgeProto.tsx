import React, { useMemo, useState } from 'react';
import { BadgeRenderer } from '../editor/components/BadgeRenderer';
import { createDefaultCard } from '../editor/defaults';
import type { CardData } from '../editor/types';

type Variant = 'klee' | 'albedo';

const createVariantCard = (variant: Variant): CardData => {
  const base = createDefaultCard();
  if (variant === 'klee') return base;
  return {
    ...base,
    prefix: '白垩之子',
    name: '阿贝多',
    quote: '想要探索世界的本源？那我们就是同路人了。',
    badgesElement: 'geo',
    characterImage: '/assets/genshin/albedo.png',
    characterLayout: {
      ...base.characterLayout, // 保留卡面用的外层层级参数
      badge: { x: -40, y: 80, scale: 1.12, rotation: 0 }, // 阿贝多徽章专用，按需调
    },
  };
};

export const BadgeProto: React.FC = () => {
  const [variant, setVariant] = useState<Variant>('klee');
  const card = useMemo(() => createVariantCard(variant), [variant]);

  return (
    <div className="badge-proto">
      <header className="badge-proto__header">
        <p className="badge-proto__eyebrow">PRODUCT PREVIEW</p>
        <h1 className="badge-proto__title">马口铁徽章</h1>
        <p className="badge-proto__hint">移动鼠标查看凸面倾斜与表面扫光</p>
      </header>

      <section className="badge-proto__stage" aria-label="徽章预览">
        <div className="badge-proto__spotlight" aria-hidden="true" />
        <BadgeRenderer card={card} size={380} />
      </section>

      <div className="badge-proto__switch" role="group" aria-label="切换角色">
        {(['klee', 'albedo'] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`badge-proto__switch-btn ${variant === item ? 'is-active' : ''}`}
            onClick={() => setVariant(item)}
          >
            {item === 'klee' ? '可莉' : '阿贝多'}
          </button>
        ))}
      </div>

      <style>{`
        .badge-proto {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 28px;
          padding: 56px 24px 72px;
          background:
            radial-gradient(ellipse at 50% 34%, rgba(52, 66, 92, 0.55), transparent 62%),
            #0b0d12;
          color: #e8ebf2;
        }
        .badge-proto__header { text-align: center; }
        .badge-proto__eyebrow {
          margin-bottom: 10px;
          font-size: 11px;
          letter-spacing: 0.32em;
          color: #8d96a8;
        }
        .badge-proto__title {
          font-size: 30px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }
        .badge-proto__hint {
          margin-top: 10px;
          font-size: 12px;
          letter-spacing: 0.08em;
          color: #798191;
        }
        .badge-proto__stage {
          position: relative;
          display: grid;
          place-items: center;
          width: min(560px, 100%);
          padding: 34px 0 44px;
        }
        .badge-proto__spotlight {
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at 50% 45%, rgba(255, 255, 255, 0.06), transparent 62%);
          pointer-events: none;
        }
        .badge-proto__switch {
          display: flex;
          gap: 6px;
          padding: 5px;
          border: 1px solid #232833;
          border-radius: 999px;
          background: #12151c;
        }
        .badge-proto__switch-btn {
          padding: 8px 20px;
          border-radius: 999px;
          font-size: 13px;
          color: #8d96a8;
          letter-spacing: 0.04em;
          transition: color 160ms ease, background-color 160ms ease;
        }
        .badge-proto__switch-btn:hover { color: #d9dee8; }
        .badge-proto__switch-btn.is-active {
          background: #2a303c;
          color: #f4e7cc;
          box-shadow: inset 0 1px rgba(255, 255, 255, 0.08);
        }
        @media (prefers-reduced-motion: reduce) {
          .badge-proto__switch-btn { transition: none; }
        }
      `}</style>
    </div>
  );
};
