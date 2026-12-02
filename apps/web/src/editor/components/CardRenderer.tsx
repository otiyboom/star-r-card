import React, { useEffect, useRef } from 'react';
import type { CardData, LayerOverrides } from '../types';
import { CardFront } from './CardFront';
import { CardBack } from './CardBack';

interface CardRendererProps {
  card: CardData;
  overrides: LayerOverrides;
  isFlipped: boolean;
  onFlipChange: (flipped: boolean) => void;
}

export const CardRenderer: React.FC<CardRendererProps> = ({
  card,
  overrides,
  isFlipped,
  onFlipChange,
}) => {
  const flipperRef = useRef<HTMLDivElement>(null);
  const targetX = useRef(0);
  const targetY = useRef(0);
  const currentX = useRef(0);
  const currentY = useRef(0);
  const rafId = useRef(0);

  useEffect(() => {
    function updatePhysics() {
      currentX.current += (targetX.current - currentX.current) * 0.1;
      currentY.current += (targetY.current - currentY.current) * 0.1;

      const element = flipperRef.current;
      if (element) {
        element.style.setProperty('--tilt-x', `${(-currentY.current * 10).toFixed(2)}deg`);
        element.style.setProperty('--tilt-y', `${(currentX.current * 12).toFixed(2)}deg`);
        element.style.setProperty('--pointer-x', `${((currentX.current * 0.5 + 0.5) * 100).toFixed(1)}%`);
        element.style.setProperty('--pointer-y', `${((currentY.current * 0.5 + 0.5) * 100).toFixed(1)}%`);
      }
      rafId.current = requestAnimationFrame(updatePhysics);
    }

    rafId.current = requestAnimationFrame(updatePhysics);
    return () => cancelAnimationFrame(rafId.current);
  }, []);

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    targetX.current = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY.current = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  };

  const handleMouseLeave = () => {
    targetX.current = 0;
    targetY.current = 0;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onFlipChange(!isFlipped);
    }
  };

  return (
    <div
      className="editor-card"
      role="button"
      tabIndex={0}
      aria-label={isFlipped ? '切换到卡牌正面' : '切换到卡牌背面'}
      aria-pressed={isFlipped}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onFlipChange(!isFlipped)}
      onKeyDown={handleKeyDown}
    >
      <div ref={flipperRef} className={`editor-card__flipper ${isFlipped ? 'is-flipped' : ''}`}>
        <div className="editor-card__face editor-card__face--front">
          <CardFront card={card} overrides={overrides} />
        </div>
        <div className="editor-card__face editor-card__face--back">
          <CardBack card={card} overrides={overrides} />
        </div>
      </div>

      <style>{`
        .editor-card {
          --tilt-x: 0deg;
          --tilt-y: 0deg;
          --pointer-x: 50%;
          --pointer-y: 50%;
          width: 324px;
          height: 530px;
          flex: 0 0 324px;
          perspective: 1200px;
          cursor: pointer;
          user-select: none;
          outline: none;
        }
        .editor-card:focus-visible {
          outline: 2px solid #d6af69;
          outline-offset: 12px;
          border-radius: 24px;
        }
        .editor-card__flipper {
          position: relative;
          width: 324px;
          height: 530px;
          transform-style: preserve-3d;
          transform: rotateX(var(--tilt-x)) rotateY(var(--tilt-y));
          transition: transform 720ms cubic-bezier(0.2, 0.85, 0.3, 1);
        }
        .editor-card__flipper.is-flipped {
          transform: rotateX(var(--tilt-x)) rotateY(calc(180deg - var(--tilt-y)));
        }
        .editor-card__face {
          position: absolute;
          inset: 0;
          width: 324px;
          height: 530px;
          border-radius: 24px;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
        }
        .editor-card__face--front { transform: rotateY(0deg); }
        .editor-card__face--back { transform: rotateY(180deg); }
        .editor-card__layer {
          position: absolute;
          pointer-events: none;
          box-sizing: border-box;
        }
        @media (prefers-reduced-motion: reduce) {
          .editor-card__flipper { transition-duration: 0.01ms; }
        }
      `}</style>
    </div>
  );
};
