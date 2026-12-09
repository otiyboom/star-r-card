import React, { useEffect, useRef } from 'react';
import { CardPackCard } from './CardPackCard';
import { CARD_ART, CARD_PACK } from './cardPackData';
import type { CardPackEntry } from './cardPackData';

type PoseKey = 'x' | 'y' | 'z' | 'rx' | 'ry' | 'rz' | 's';

interface FanPose {
  x: number;
  y: number;
  z: number;
  rz: number;
  s: number;
}

interface CardState {
  data: CardPackEntry;
  el: HTMLDivElement;
  face: HTMLDivElement;
  i: number;
  slot: number;
  hover: boolean;
  glad: boolean;
  kb: boolean;
  up: boolean;
  hx: number;
  hy: number;
  until: number;
  landAt: number;
  rank: number;
  f: FanPose;
  p: Record<PoseKey, Spring>;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** SwiftUI 风格的 (response, bounce) 弹簧 */
class Spring {
  x: number;
  to: number;
  v = 0;
  k = 0;
  c = 0;

  constructor(value: number, response = 0.55, bounce = 0.22) {
    this.x = value;
    this.to = value;
    this.set(response, bounce);
  }

  set(response: number, bounce = 0) {
    this.k = (2 * Math.PI / response) ** 2;
    this.c = 4 * Math.PI * (1 - bounce) / response;
  }

  step(h: number) {
    this.v += (this.k * (this.to - this.x) - this.c * this.v) * h;
    this.x += this.v * h;
  }
}

const createPose = () =>
  ({
    x: new Spring(0),
    y: new Spring(0),
    z: new Spring(0),
    rx: new Spring(0),
    ry: new Spring(0),
    rz: new Spring(0),
    s: new Spring(1),
  }) satisfies Record<PoseKey, Spring>;

export const CardPackStage: React.FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const handheld = window.matchMedia('(pointer: coarse)').matches;
    const pointer = { x: 0, y: 0, in: false, tap: false, touch: false };

    const list: CardState[] = [];
    CARD_PACK.forEach((data, i) => {
      const el = cardRefs.current[i];
      const face = el?.querySelector<HTMLDivElement>('.cp-face');
      if (!el || !face) return;
      list.push({
        data,
        el,
        face,
        i,
        slot: i,
        hover: false,
        glad: false,
        kb: false,
        up: false,
        hx: 0.5,
        hy: 0.5,
        until: 0,
        landAt: -1,
        rank: i,
        f: { x: 0, y: 0, z: 0, rz: 0, s: 1 },
        p: createPose(),
      });
      el.style.zIndex = String(CARD_PACK.length - i);
    });
    if (!list.length) return;

    const fan = (card: CardState): FanPose => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const count = list.length;
      const middle = card.slot - (count - 1) / 2;
      const cardWidth = card.el.offsetWidth;

      // 竖屏：卡片像摊在桌面上一样摆成 2 + 1 + 2，保证每张角色都露出来
      if (height > width * 1.15) {
        const w = Math.min((width - 34) / 2, (height - 150) / 2.72 / 1.4, cardWidth);
        const [x, y, rz] = ([[-1, -1, -4], [1, -1, 4], [0, 0, 0], [-1, 1, 3], [1, 1, -3]] as const)[
          card.slot
        ] ?? [0, 0, 0];
        return { x: x * (w / 2 + 5), y: -15 + y * w * 1.4 * 0.86, z: x || y ? 0 : 40, rz, s: w / cardWidth };
      }

      const scale = clamp((width - 48) / (cardWidth * (1 + (count - 1) * 1.08)), 0.6, 1);
      const w = cardWidth * scale;
      const side = Math.min(w * 1.08, (width - 120 - w) / (count - 1));
      const tight = side < w;
      const ends = (count - 1) / 2;
      const lean = ends * 7 * Math.PI / 180;
      const near = 1400 / (1400 - ends * 40);
      // 扇形两端会向外倾，悬停时还会抬升放大；预留两侧余量，保证不出边框
      const gap = tight
        ? Math.max(
            6,
            Math.min(
              side,
              (width / 2 - 32 - (w / 2 * Math.cos(lean) + w * 0.7 * Math.sin(lean)) * near) / (ends * near),
            ),
          )
        : side;

      return {
        x: middle * gap,
        y: -height * 0.03 + middle * middle * (tight ? 9 : 5) * scale,
        z: tight ? middle * 40 : 0,
        rz: middle * (tight ? 7 : 2),
        s: scale,
      };
    };

    for (const card of list) {
      card.f = fan(card);
      card.p.x.x = card.p.x.to = card.f.x;
      card.p.y.x = card.p.y.to = card.f.y;
      card.p.z.x = card.p.z.to = card.f.z;
      card.p.rz.x = card.p.rz.to = card.f.rz;
      card.p.s.x = card.p.s.to = card.f.s;
      card.el.style.transform = `translate3d(${card.f.x}px,${card.f.y}px,${card.f.z}px) rotateZ(${card.f.rz}deg) scale(${card.f.s})`;
    }

    // 根据卡牌静止位置判定指针落在哪张牌上，避免抬起/倾斜后判定跳动
    const aimed = (): CardState | null => {
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      let best: CardState | null = null;
      for (const card of list) {
        const f = card.f;
        const near = 1400 / (1400 - f.z);
        const angle = f.rz * Math.PI / 180;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const w = card.el.offsetWidth * f.s * near;
        const h = w * 1.4;
        const dx = pointer.x - (width / 2 + f.x * near);
        const dy = pointer.y - (height / 2 + f.y * near);
        const hx = (dx * cos + dy * sin) / w + 0.5;
        const hy = (dy * cos - dx * sin) / h + 0.5;
        if (hx >= 0 && hx <= 1 && hy >= 0 && hy <= 1 && (!best || f.z >= best.f.z)) {
          best = card;
          card.hx = hx;
          card.hy = hy;
        }
      }
      return best;
    };

    const syncPointer = (event: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.in = true;
      pointer.touch = event.pointerType !== 'mouse';
    };

    const onPointerMove = (event: PointerEvent) => syncPointer(event);
    const onPointerDown = (event: PointerEvent) => {
      syncPointer(event);
      pointer.tap = true;
    };
    const onPointerLeave = () => {
      pointer.in = false;
    };
    const onWindowBlur = () => {
      pointer.in = false;
    };

    const onResize = () => {
      if (!stage.clientWidth || !stage.clientHeight) return;
      for (const card of list) card.f = fan(card);
    };

    const focusHandlers = list.map((card) => {
      const onFocus = () => {
        card.kb = card.el.matches(':focus-visible');
      };
      const onBlur = () => {
        card.kb = false;
      };
      card.el.addEventListener('focus', onFocus);
      card.el.addEventListener('blur', onBlur);
      return { card, onFocus, onBlur };
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const active = list.find((card) => card.el === document.activeElement);
      if (!active) return;
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      const slot = clamp(active.slot + step, 0, list.length - 1);
      list.find((card) => card.slot === slot)?.el.focus({ preventScroll: true });
      event.preventDefault();
    };

    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);

    let raf = 0;
    let t = 0;
    let last = performance.now();
    let calm = false;

    const frame = (now: number) => {
      // 手机：最多 60fps，静止时降到约 30fps，省电
      if (handheld && now - last < (calm ? 30 : 14)) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      const motion = reduce ? 0 : 1;

      const springs = list.flatMap((card) => Object.values(card.p));
      const steps = Math.ceil(dt * 240);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) for (const spring of springs) spring.step(h);

      [...list].sort((a, b) => a.p.z.x - b.p.z.x).forEach((card, index) => { card.rank = index + 1; });

      const hot = pointer.in || pointer.tap ? aimed() : null;
      const tall = stage.clientHeight > stage.clientWidth * 1.15;
      pointer.tap = false;

      for (const card of list) {
        const p = card.p;
        if (card === hot) card.until = t + (pointer.touch ? 1.1 : 0);
        card.hover = card === hot || t < card.until || card.kb;
        if (card.kb && card !== hot) {
          card.hx = 0.5 + Math.sin(t * 1.7) * 0.22 * motion;
          card.hy = 0.5 + Math.cos(t * 1.3) * 0.16 * motion;
        }

        const f = card.f;
        const on = card.hover;
        if (on !== card.glad) {
          card.glad = on;
          card.el.classList.toggle('cp-glad', on);
        }

        p.x.to = f.x;
        p.s.to = f.s;
        p.y.to = f.y + (on ? -16 : 0);
        p.z.to = f.z + (on ? 110 : 0);
        p.rz.to = on ? f.rz * 0.3 : f.rz;
        p.rx.to = on ? (0.5 - card.hy) * 36 : 0;
        p.ry.to = on ? (card.hx - 0.5) * 40 : 0;

        // 位移速度带一点惯性倾斜，像卡牌在空气里飘
        const rx = p.rx.x - clamp(p.y.v * 0.006, -8, 8);
        const ry = p.ry.x + clamp(p.x.v * 0.008, -12, 12);
        card.el.style.transform = `translate3d(${p.x.x}px,${p.y.x}px,${p.z.x}px) rotateZ(${p.rz.x}deg) rotateX(${rx}deg) rotateY(${ry}deg) scale(${p.s.x})`;
        card.up = card.hover || (card.up && p.z.x > f.z + 30);
        card.el.style.zIndex = String(card.up ? 9 : tall ? card.rank : list.length - card.i);

        const ease = reduce ? 1 : clamp((t - card.landAt - 0.2) / 0.5, 0, 1);
        if (ease && (!handheld || card.up || ease < 1)) {
          const nx = clamp(ry / 24, -1, 1) * ease;
          const ny = clamp(rx / 24, -1, 1) * ease;
          card.face.style.setProperty('--cp-px', (50 + nx * 50).toFixed(1));
          card.face.style.setProperty('--cp-py', (50 - ny * 50).toFixed(1));
          card.face.style.setProperty('--cp-hyp', Math.min(1, Math.hypot(nx, ny)).toFixed(3));
        }
      }

      calm = !list.some((card) => card.up || t < card.landAt + 1);
      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      focusHandlers.forEach(({ card, onFocus, onBlur }) => {
        card.el.removeEventListener('focus', onFocus);
        card.el.removeEventListener('blur', onBlur);
      });
    };
  }, []);

  return (
    <div className="cp-stage" ref={stageRef} role="group" aria-label="3 档稀有度卡牌演示">
      <div className="cp-scene">
        {CARD_PACK.map((data, index) => {
          return (
            <div
              key={data.name}
              ref={(element) => {
                cardRefs.current[index] = element;
              }}
              className="cp-card"
              data-rarity={data.rarity}
              data-char={data.art}
              role="img"
              tabIndex={0}
              aria-label={`${data.name}，${data.label}，No. ${data.no}`}
            >
              <CardPackCard data={data} art={CARD_ART[data.art]} />
            </div>
          );
        })}
      </div>
      <p className="cp-hint">移动指针倾斜卡牌 · 悬停或点击唤醒角色 · ← → 切换卡牌</p>
      <style>{`
        .cp-stage {
          --cp-cw: clamp(150px, 17vw, 210px);
          --cp-ch: calc(var(--cp-cw) * 1.4);
          --cp-rainbow: repeating-linear-gradient(110deg, #ff7aa8 0%, #ffcf6b 5%, #a8ff8a 10%, #6be2ff 15%, #9b8cff 20%, #ff7aa8 25%);
          /* 阈值噪声：稀疏白点做闪粉遮罩 */
          --cp-glitter: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.8' seed='7' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 14 0 0 0 -8.6'/></filter><rect width='160' height='160' filter='url(%23g)'/></svg>");
          position: relative;
          height: clamp(520px, 66vh, 700px);
          overflow: hidden;
          border: 1px solid rgba(20, 16, 40, 0.08);
          border-radius: 28px;
          background: radial-gradient(120% 90% at 50% 38%, #f3f1ec, #e8e5df 58%, #d8d4cb);
          perspective: 1400px;
          perspective-origin: 50% 40%;
          user-select: none;
          -webkit-user-select: none;
        }
        .cp-scene {
          position: absolute;
          inset: 0;
          transform-style: preserve-3d;
          pointer-events: none;
        }
        .cp-card {
          position: absolute;
          left: 50%;
          top: 50%;
          width: var(--cp-cw);
          height: var(--cp-ch);
          margin: calc(var(--cp-ch) / -2) 0 0 calc(var(--cp-cw) / -2);
          transform-style: preserve-3d;
          will-change: transform;
          pointer-events: auto;
          touch-action: pan-y;
          outline: none;
          --cp-px: 50;
          --cp-py: 50;
          --cp-hyp: 0;
        }
        .cp-card:focus-visible .cp-face {
          outline: 2px solid #0a84ff;
          outline-offset: 3px;
        }

        /* 卡牌截面：三层薄板叠出厚度，倾斜时露出深色卡边 */
        .cp-slab {
          position: absolute;
          inset: 0;
          border-radius: calc(var(--cp-cw) * 0.05);
          background: var(--cp-edge);
          pointer-events: none;
        }
        .cp-slab:nth-child(1) { transform: translateZ(-1.5px); }
        .cp-slab:nth-child(2) { transform: translateZ(-3px); }
        .cp-slab:nth-child(3) {
          transform: translateZ(-4.5px);
          box-shadow: 0 26px 40px -16px rgb(20 16 40 / 0.5);
        }

        .cp-face {
          position: absolute;
          inset: 0;
          border-radius: calc(var(--cp-cw) * 0.05);
          overflow: hidden;
          isolation: isolate;
          container-type: inline-size;
          background: var(--cp-frame);
          color: var(--cp-text);
        }
        .cp-win {
          position: absolute;
          left: 6%;
          right: 6%;
          top: 4.3%;
          height: 60%;
          border-radius: 4cqw;
          overflow: hidden;
          box-shadow: inset 0 2px 5px rgb(0 0 0 / 0.35), inset 0 0 0 1px rgb(0 0 0 / 0.12);
        }
        .cp-drop {
          position: absolute;
          left: 28%;
          right: 28%;
          bottom: 7%;
          height: 8%;
          border-radius: 50%;
          background: radial-gradient(closest-side, rgb(0 0 0 / 0.5), transparent);
          filter: blur(1.5px);
        }
        .cp-name {
          position: absolute;
          left: 7%;
          top: 68.5%;
          font: 700 9.5cqw/1 ui-rounded, 'SF Pro Rounded', system-ui, sans-serif;
          letter-spacing: -0.02em;
        }
        .cp-type {
          position: absolute;
          right: 7%;
          top: 69.5%;
          padding: 1.6cqw 2.6cqw;
          border-radius: 9cqw;
          background: rgb(127 127 127 / 0.16);
          font: 600 3.6cqw/1 system-ui, sans-serif;
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }
        .cp-rule {
          position: absolute;
          left: 7%;
          right: 7%;
          top: 83%;
          height: 1px;
          background: currentColor;
          opacity: 0.15;
        }
        .cp-no,
        .cp-rar {
          position: absolute;
          bottom: 5.5%;
          font: 500 3.8cqw/1 system-ui, sans-serif;
          font-variant-numeric: tabular-nums;
        }
        .cp-no { left: 7%; opacity: 0.6; }
        .cp-rar { right: 7%; font-weight: 600; opacity: 0.8; }

        /* 角色立绘：包在卡面之外，悬停时向观察者方向浮起 */
        .cp-pop {
          position: absolute;
          left: 11%;
          top: 5.5%;
          width: 78%;
          aspect-ratio: 1;
          transform: translateZ(calc(var(--cp-cw) * 0.14));
          pointer-events: none;
        }
        .cp-pop .cp-body {
          filter: drop-shadow(0 3px 5px rgb(0 0 0 / 0.3));
        }
        .cp-body {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }
        .cp-eye {
          position: absolute;
          transition: opacity 0.09s, scale 0.14s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .cp-pupil {
          display: block;
          width: 100%;
          height: auto;
          transition: scale 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .cp-smile {
          position: absolute;
          height: auto;
          transition: opacity 0.08s, scale 0.2s cubic-bezier(0.23, 1, 0.32, 1);
        }
        .cp-joy {
          position: absolute;
          height: auto;
          opacity: 0;
          scale: 0.7;
          transition: opacity 0.09s, scale 0.34s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .cp-glad .cp-joy { opacity: 1; scale: 1; }
        .cp-glad .cp-eye,
        .cp-glad .cp-smile { opacity: 0; scale: 0.7; }

        /* 镭射：彩虹随倾斜滑动，闪粉颗粒接光，高光落在光源处 */
        .cp-holo,
        .cp-glare {
          position: absolute;
          inset: 0;
          z-index: 2;
          border-radius: inherit;
          pointer-events: none;
        }
        .cp-holo {
          background: var(--cp-rainbow) calc(var(--cp-px) * 1%) calc(var(--cp-py) * 1%) / 400% 400%;
          mix-blend-mode: color-dodge;
          opacity: calc(0.3 + var(--cp-hyp) * 0.6);
          filter: brightness(0.7) contrast(1.5) saturate(1.4);
        }
        .cp-holo::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: var(--cp-rainbow) 50% 50% / 400% 400%;
          mask: var(--cp-glitter) 0 0 / 140px 140px;
          filter: brightness(1.8);
        }
        .cp-glare {
          background: radial-gradient(
            farthest-corner circle at calc(var(--cp-px) * 1%) calc(var(--cp-py) * 1%),
            rgb(255 255 255 / 0.8),
            rgb(255 255 255 / 0.12) 38%,
            rgb(0 0 0 / 0.3)
          );
          mix-blend-mode: overlay;
          opacity: calc(0.25 + var(--cp-hyp) * 0.55);
        }

        /* 清漆层：整卡透明罩，热点跟光、上缘亮边、两道玻璃窗反光 */
        .cp-glaze {
          position: absolute;
          inset: 0;
          z-index: 3;
          border-radius: inherit;
          pointer-events: none;
          overflow: hidden;
          box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.28), inset 0 2px 1.5px rgb(255 255 255 / 0.8), inset 0 -2px 4px rgb(0 0 0 / 0.18);
          background:
            radial-gradient(42% 26% at calc(var(--cp-px) * 1%) calc(var(--cp-py) * 1%), rgb(255 255 255 / calc(0.1 + var(--cp-hyp) * 0.5)), #0000),
            linear-gradient(rgb(255 255 255 / 0.24), #0000 16%);
        }
        .cp-gloss {
          position: absolute;
          left: 0;
          top: 0;
          width: 220%;
          height: 100%;
          pointer-events: none;
          will-change: transform;
          mask: linear-gradient(#000 30%, #0000 88%);
          background: linear-gradient(
            112deg,
            #0000 44%,
            rgb(255 255 255 / 0.4) 44.4%,
            rgb(255 255 255 / 0.13) 52%,
            #0000 52.4%,
            #0000 54%,
            rgb(255 255 255 / 0.22) 54.3%,
            rgb(255 255 255 / 0.05) 56.4%,
            #0000 56.7%
          );
          transform: translate3d(calc(var(--cp-px) * 0.54545% - 54.545%), 0, 0);
        }

        /* 3 档稀有度的主题与光效形态 */
        .cp-card[data-rarity='common'] {
          --cp-frame: linear-gradient(165deg, #fdfcf9, #ebe8e1);
          --cp-text: #1b1a17;
          --cp-edge: #cfcac0;
        }
        .cp-card[data-rarity='rare'] {
          --cp-frame: linear-gradient(165deg, #272d63, #11142e);
          --cp-text: #eef0ff;
          --cp-edge: #0b0d20;
        }
        .cp-card[data-rarity='ultra'] {
          --cp-frame: linear-gradient(135deg, #f9e7a8, #d6a43a 28%, #fff2c4 50%, #c38a26 72%, #f4d57e);
          --cp-text: #3a2600;
          --cp-edge: #94661a;
        }
        .cp-card[data-rarity='common'] .cp-holo {
          inset: 4.3% 6% 35.7%;
          border-radius: 4cqw;
          background: var(--cp-rainbow) 50% 50% / 400% 400%;
          mask: var(--cp-glitter) 0 0 / 110px 110px;
          opacity: calc(0.55 + var(--cp-hyp) * 0.45);
        }
        .cp-card[data-rarity='common'] .cp-holo::after { display: none; }
        .cp-card[data-rarity='ultra'] .cp-holo {
          mix-blend-mode: overlay;
          opacity: calc(0.5 + var(--cp-hyp) * 0.5);
          background:
            repeating-conic-gradient(
              from calc(var(--cp-px) * 1deg) at 50% 40%,
              #0000 0 3deg,
              rgb(255 255 255 / 0.45) 4deg 5deg,
              #0000 6deg 10deg
            ),
            var(--cp-rainbow) calc(var(--cp-px) * 1%) calc(var(--cp-py) * 1%) / 400% 400%;
        }

        /* 每张卡自己的画框窗口底纹 */
        .cp-card[data-char='blip'] .cp-win {
          background: repeating-radial-gradient(circle at 50% 62%, #ffb59c 0 7%, #ffa384 7% 14%);
        }
        .cp-card[data-char='cubit'] .cp-win {
          background:
            repeating-linear-gradient(30deg, rgb(255 255 255 / 0.14) 0 1px, #0000 1px 16px),
            repeating-linear-gradient(150deg, rgb(255 255 255 / 0.14) 0 1px, #0000 1px 16px),
            linear-gradient(#1f8a6f, #0f5446);
        }
        .cp-card[data-char='facet'] .cp-win {
          background: radial-gradient(circle at 50% 42%, #7d66ff, #2c1f86 55%, #160f4a);
        }
        .cp-card[data-char='ringo'] .cp-win {
          background:
            radial-gradient(circle, #fff 0 1px, #0000 1.6px) 0 0 / 26px 26px,
            radial-gradient(circle, rgb(255 255 255 / 0.6) 0 0.8px, #0000 1.3px) 13px 9px / 19px 19px,
            linear-gradient(165deg, #0a1033, #1f34c8);
        }
        .cp-card[data-char='nova'] .cp-win {
          background:
            radial-gradient(circle at 50% 56%, rgb(255 232 160 / 0.95), #0000 55%),
            repeating-conic-gradient(from 0deg at 50% 56%, #ff5fa2 0 7.5deg, #ff8f5c 7.5deg 15deg);
        }

        .cp-hint {
          position: absolute;
          left: 16px;
          right: 16px;
          bottom: 14px;
          font-size: 12px;
          letter-spacing: 0.06em;
          text-align: center;
          color: #6f6f6b;
          pointer-events: none;
        }

        @media (pointer: coarse) {
          .cp-slab:nth-child(-n + 2) { display: none; }
          .cp-card { touch-action: pan-y; }
        }
        @media (prefers-reduced-motion: reduce) {
          .cp-eye,
          .cp-pupil,
          .cp-smile,
          .cp-joy { transition-duration: 0.01ms; }
        }
      `}</style>
    </div>
  );
};
