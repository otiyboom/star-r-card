import React, { useRef, useEffect, useCallback } from 'react';

export interface GenshinSSRCardProps {
  isFlipped: boolean;
  onFlipChange?: (flipped: boolean) => void;
  isExploded?: boolean;
  tiltSensitivity?: number; // 0.5 ~ 2
  foilIntensity?: 'subtle' | 'standard' | 'vivid';
  cardNo?: string;
  className?: string;
}

export const GenshinSSRCard: React.FC<GenshinSSRCardProps> = ({
  isFlipped,
  onFlipChange,
  isExploded = false,
  tiltSensitivity = 1.0,
  foilIntensity = 'standard',
  cardNo = 'NO.4449',
  className = '',
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // 物理阻尼与插值变量 (Lerp Engine)
  const targetX = useRef<number>(0);
  const targetY = useRef<number>(0);
  const currentX = useRef<number>(0);
  const currentY = useRef<number>(0);
  const rafId = useRef<number>(0);

  const updatePhysics = useCallback(() => {
    // 阻尼系数 (0.09 获得优雅的物理重质感)
    const damping = 0.09;
    currentX.current += (targetX.current - currentX.current) * damping;
    currentY.current += (targetY.current - currentY.current) * damping;

    const el = cardRef.current;
    if (el) {
      const cx = currentX.current;
      const cy = currentY.current;

      const baseTilt = 18 * tiltSensitivity;
      const tiltX = -cy * baseTilt;
      const tiltY = cx * baseTilt;

      // 映射到百分比 (0% ~ 100%) 用于光斑与全息渐变定位
      const pointerX = (cx * 0.5 + 0.5) * 100;
      const pointerY = (cy * 0.5 + 0.5) * 100;

      el.style.setProperty('--tilt-x', `${tiltX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-y', `${tiltY.toFixed(2)}deg`);
      el.style.setProperty('--pointer-x', `${pointerX.toFixed(1)}%`);
      el.style.setProperty('--pointer-y', `${pointerY.toFixed(1)}%`);
      el.style.setProperty('--raw-x', `${cx.toFixed(3)}`);
      el.style.setProperty('--raw-y', `${cy.toFixed(3)}`);
    }

    rafId.current = requestAnimationFrame(updatePhysics);
  }, [tiltSensitivity]);

  useEffect(() => {
    rafId.current = requestAnimationFrame(updatePhysics);
    return () => cancelAnimationFrame(rafId.current);
  }, [updatePhysics]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    targetX.current = (x - 0.5) * 2;
    targetY.current = (y - 0.5) * 2;
  };

  const handleMouseLeave = () => {
    targetX.current = 0;
    targetY.current = 0;
  };

  // 移动端陀螺仪
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const clampedGamma = Math.min(Math.max(e.gamma, -35), 35);
      const clampedBeta = Math.min(Math.max(e.beta - 40, -35), 35);
      targetX.current = (clampedGamma / 35) * tiltSensitivity;
      targetY.current = (clampedBeta / 35) * tiltSensitivity;
    };

    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [tiltSensitivity]);

  const foilOpacityA = foilIntensity === 'subtle' ? 0.45 : foilIntensity === 'vivid' ? 0.85 : 0.65;
  const foilOpacityB = foilIntensity === 'subtle' ? 0.55 : foilIntensity === 'vivid' ? 0.95 : 0.75;

  return (
    <div
      className={`genshin-card-stage ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={() => onFlipChange && onFlipChange(!isFlipped)}
    >
      <div
        ref={cardRef}
        className={`card-flipper ${isFlipped ? 'is-flipped' : ''} ${isExploded ? 'is-exploded' : ''}`}
        style={{
          // @ts-ignore
          '--foil-op-a': foilOpacityA,
          '--foil-op-b': foilOpacityB,
        }}
      >
        {/* ========================================================= */}
        {/* 正面：阿贝多 SSR 14 层破框全息卡牌                          */}
        {/* ========================================================= */}
        <div className="card-face card-front">
          {/* L1: 底座双圈深灰金属外边框 */}
          <div className="card-layer layer-1-base" />

          {/* L2: 岩金呼吸外发光金属包边 */}
          <div className="card-layer layer-2-metal-rim" />

          {/* L3: 深蓝紫原神星盘纹理视差背景 */}
          <div className="card-layer layer-3-bg" />

          {/* L4: 右上原神书法官方 Logo */}
          <div className="card-layer layer-4-logo">
            <img src="/assets/genshin/genshin-logo-cn.png" alt="原神" className="genshin-cn-img" />
          </div>

          {/* L5a: 反向双层镭射全息 A (彩虹衍射光带，同向滑动) */}
          <div className="card-layer layer-5a-foil-rainbow" />

          {/* L5b: 反向双层镭射全息 B (岩金强光扫光，反向滑动) */}
          <div className="card-layer layer-5b-foil-gold" />

          {/* L6: 中景雕花内框 (带有蒙德风车徽章四角饰物) */}
          <div className="card-layer layer-6-inner-frame">
            <img src="/assets/genshin/mondstadt-crest.png" alt="crest" className="corner-crest top-right" />
            <img src="/assets/genshin/mondstadt-crest.png" alt="crest" className="corner-crest bottom-left" />
            <img src="/assets/genshin/mondstadt-crest.png" alt="crest" className="corner-crest bottom-right" />
          </div>

          {/* L7: 核心角色立绘 (阿贝多，完整收在卡牌画幅内，下摆藏于底座之后) */}
          <div className="card-layer layer-7-popout-character">
            <img
              src="/assets/genshin/albedo.png"
              alt="阿贝多"
              className="albedo-popout-img"
              draggable={false}
            />
          </div>

          {/* L8: 炼金尘埃与悬浮金光粒子 */}
          <div className="card-layer layer-8-geo-particles">
            <span className="geo-sparkle sp-1">✦</span>
            <span className="geo-sparkle sp-2">✦</span>
            <span className="geo-sparkle sp-3">✧</span>
          </div>

          {/* L9: 飘洒岩结晶落叶碎片 */}
          <div className="card-layer layer-9-crystal-shards">
            <span className="shard sh-1" />
            <span className="shard sh-2" />
            <span className="shard sh-3" />
          </div>

          {/* L10: 底部弧形遮罩底座 (整齐遮挡阿贝多下半身)，顶边为向下凹陷的弧线 */}
          <div className="card-layer layer-10-bottom-panel">
            <svg
              className="bottom-panel-arc"
              viewBox="0 0 296 155"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="genshin-bottom-panel-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#191e30" stopOpacity="0.94" />
                  <stop offset="1" stopColor="#0e121e" stopOpacity="0.98" />
                </linearGradient>
              </defs>
              <path
                d="M 0.75 0.75 Q 148 22.5 295.25 0.75 L 295.25 142.25 Q 295.25 154.25 283.25 154.25 L 12.75 154.25 Q 0.75 154.25 0.75 142.25 Z"
                fill="url(#genshin-bottom-panel-fill)"
                stroke="#d4af37"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* L11: 底部 5 星与角色名言信息内容 */}
          <div className="card-layer layer-11-info-content">
            <div className="stars-cluster">
              <span className="star-gold">★</span>
              <span className="star-gold">★</span>
              <span className="star-gold">★</span>
              <span className="star-gold">★</span>
              <span className="star-gold">★</span>
            </div>
            <div className="char-name-block">
              <span className="char-prefix">「白垩之子」</span>
              <span className="char-name">阿贝多</span>
            </div>
            <p className="char-quote">
              “宇宙即是颠倒的真实，地底是不可记忆之回忆。”
            </p>
          </div>

          {/* L12: 右下角金色岩元素徽章 */}
          <div className="card-layer layer-12-element-badge">
            <div className="badge-ring">
              <img src="/assets/genshin/geo-element.png" alt="Geo" className="geo-icon-img" />
            </div>
          </div>

          {/* L13: 左上角 SSR 破框金色品阶大标 */}
          <div className="card-layer layer-13-ssr-badge">
            <span className="ssr-text">SSR</span>
          </div>

          {/* L14: 全局玻璃反光镜面覆盖层 */}
          <div className="card-layer layer-14-glass-glare" />
        </div>

        {/* ========================================================= */}
        {/* 背面：原神官方星盘与蒙德法阵牌背                             */}
        {/* ========================================================= */}
        <div className="card-face card-back">
          <div className="back-base-border" />
          <div className="back-gold-rim" />

          {/* 星盘夜空背景 */}
          <div className="back-bg-pattern" />

          {/* 放射性法阵光线 */}
          <div className="back-sunburst-lines" />

          {/* 中心核心大徽盘：金色外圈 + 蒙德风车徽章 + GENSHIN IMPACT 英文标 */}
          <div className="back-center-disc">
            <div className="back-crest-backdrop">
              <img src="/assets/genshin/mondstadt-crest.png" alt="Mondstadt" className="back-crest-img" />
            </div>
            <div className="back-logo-wrap">
              <img src="/assets/genshin/genshin-logo-en.png" alt="Genshin Impact" className="back-logo-img" />
            </div>
            <div className="back-geo-accent">
              <img src="/assets/genshin/geo-element.png" alt="Geo" className="back-geo-img" />
            </div>
          </div>

          {/* 底部名言信息条 */}
          <div className="back-quote-bar">
            <div className="back-avatar-frame">
              <img src="/assets/genshin/albedo-avatar.webp" alt="Albedo Avatar" className="back-avatar-img" />
            </div>
            <div className="back-quote-content">
              <span className="back-quote-title">西风骑士团首席炼金术士</span>
              <p className="back-quote-text">
                “思考是生命的特权。即便在未知的领域，我也不会停下脚步。”
              </p>
            </div>
          </div>

          {/* 背面镜面玻璃反光 */}
          <div className="card-layer layer-14-glass-glare" />
        </div>
      </div>

      {/* 外部卡牌编号与翻转提示 */}
      <div className="card-meta-bar">
        <span className="card-no">卡牌编号 {cardNo}</span>
        <span className="card-hint">· 点击任意区域 3D 翻转</span>
      </div>

      <style>{`
        .genshin-card-stage {
          --card-w: 324px;
          --card-h: 530px;
          width: var(--card-w);
          perspective: 1200px;
          user-select: none;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          margin: 0 auto;
        }

        .card-flipper {
          width: var(--card-w);
          height: var(--card-h);
          position: relative;
          transform-style: preserve-3d;
          transition: transform 0.75s cubic-bezier(0.2, 0.85, 0.3, 1);
          /* 常态保留 4°/6° 微倾角，配合厚度板让卡牌静止时也有立体姿态 */
          transform: rotateX(calc(var(--tilt-x, 0deg) + 4deg)) rotateY(calc(var(--tilt-y, 0deg) - 6deg));
        }

        .card-flipper.is-flipped {
          transform: rotateX(calc(var(--tilt-x, 0deg) + 4deg)) rotateY(calc(174deg - var(--tilt-y, 0deg)));
        }

        /* 3D 爆炸图模式 (Layer Explosion View) */
        .card-flipper.is-exploded .card-front .card-layer {
          transition: transform 0.5s ease-out, opacity 0.3s ease;
        }
        .card-flipper.is-exploded .layer-1-base { transform: translateZ(-20px) !important; }
        .card-flipper.is-exploded .layer-2-metal-rim { transform: translateZ(-5px) !important; }
        .card-flipper.is-exploded .layer-3-bg { transform: translateZ(15px) !important; }
        .card-flipper.is-exploded .layer-4-logo { transform: translateZ(35px) !important; }
        .card-flipper.is-exploded .layer-5a-foil-rainbow { transform: translateZ(55px) !important; }
        .card-flipper.is-exploded .layer-5b-foil-gold { transform: translateZ(75px) !important; }
        .card-flipper.is-exploded .layer-6-inner-frame { transform: translateZ(95px) !important; }
        .card-flipper.is-exploded .layer-7-popout-character { transform: translateZ(135px) !important; }
        .card-flipper.is-exploded .layer-8-geo-particles { transform: translateZ(155px) !important; }
        .card-flipper.is-exploded .layer-9-crystal-shards { transform: translateZ(170px) !important; }
        .card-flipper.is-exploded .layer-10-bottom-panel { transform: translateZ(190px) !important; }
        .card-flipper.is-exploded .layer-11-info-content { transform: translateZ(215px) !important; }
        .card-flipper.is-exploded .layer-12-element-badge { transform: translateZ(235px) !important; }
        .card-flipper.is-exploded .layer-13-ssr-badge { transform: translateZ(255px) !important; }
        .card-flipper.is-exploded .layer-14-glass-glare { transform: translateZ(275px) !important; }

        .card-face {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          transform-style: preserve-3d;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          overflow: visible;
        }

        /* 卡牌截面：正反面各挂一块 z=-16px 的暗色厚板，倾斜时在贴边一侧露出细条，
           形成实体卡边；因为挂在各自面内，翻转后不会跑到牌背前面 */
        .card-front::before,
        .card-back::before {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 24px;
          background: linear-gradient(135deg, #59647c 0%, #2b3346 40%, #0b0f17 100%);
          transform: translateZ(-16px);
          pointer-events: none;
        }

        .card-front {
          transform: rotateY(0deg);
        }

        .card-back {
          transform: rotateY(180deg);
          background: #141b2a;
          border: 4px solid #2e3b52;
          border-radius: 24px;
          overflow: hidden;
        }

        .card-layer {
          position: absolute;
          pointer-events: none;
        }

        /* 全画幅覆盖图层 */
        .layer-1-base,
        .layer-2-metal-rim,
        .layer-3-bg,
        .layer-5a-foil-rainbow,
        .layer-5b-foil-gold,
        .layer-6-inner-frame,
        .layer-7-popout-character,
        .layer-8-geo-particles,
        .layer-9-crystal-shards,
        .layer-14-glass-glare {
          inset: 0;
          border-radius: inherit;
        }

        /* ---------------------------------------------------- */
        /* 正面 14 层详尽样式                                     */
        /* ---------------------------------------------------- */
        
        /* L1: 底座边框 (投影随倾斜方向偏移，强化卡牌与台面的距离感) */
        .layer-1-base {
          z-index: 1;
          border: 4px solid #232838;
          box-shadow:
            calc(var(--raw-x, 0) * -22px) calc(20px + var(--raw-y, 0) * -16px) 45px rgba(0, 0, 0, 0.65),
            inset 0 0 0 2px #101420;
          background: #151a26;
        }

        /* L2: 金属呼吸边框 (带有金色与淡紫微光) */
        .layer-2-metal-rim {
          z-index: 2;
          inset: 4px;
          border: 2px solid rgba(255, 215, 120, 0.75);
          border-radius: 20px;
          animation: rimBreathe 3.5s ease-in-out infinite alternate;
        }
        @keyframes rimBreathe {
          0% { box-shadow: 0 0 10px rgba(230, 180, 70, 0.35), inset 0 0 6px rgba(255, 230, 150, 0.25); }
          100% { box-shadow: 0 0 26px rgba(255, 215, 80, 0.8), inset 0 0 14px rgba(255, 240, 180, 0.6); }
        }

        /* L3: 角色立绘氛围底图 (高斯模糊 + 压暗，作为卡牌背景) */
        .layer-3-bg {
          z-index: 3;
          inset: 6px;
          border-radius: 18px;
          overflow: hidden;
          background-color: #1b2238;
          transform: translateZ(4px) translate(calc(var(--raw-x, 0) * -7px), calc(var(--raw-y, 0) * -7px));
        }
        /* 伪元素单独承载背景图与滤镜，负 inset 让模糊边缘溢出后被层内裁掉，避免糊住金色包边 */
        .layer-3-bg::before {
          content: '';
          position: absolute;
          inset: -48px;
          background-image: url('/assets/genshin/albedo.png');
          background-size: cover;
          background-position: center 12%;
          filter: blur(18px) brightness(0.48) saturate(0.85);
        }
        /* 紫色调色层 + 上下暗角，让立绘底图融入原卡配色并保证文字可读 */
        .layer-3-bg::after {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(circle at 50% 42%, rgba(8, 10, 20, 0) 28%, rgba(8, 10, 20, 0.5) 100%),
            linear-gradient(160deg, rgba(58, 36, 96, 0.5) 0%, rgba(24, 30, 54, 0.45) 55%, rgba(12, 16, 30, 0.6) 100%),
            linear-gradient(
              180deg,
              rgba(10, 14, 26, 0.35) 0%,
              rgba(10, 14, 26, 0) 35%,
              rgba(10, 14, 26, 0.1) 65%,
              rgba(10, 14, 26, 0.5) 100%
            );
        }

        /* L4: 原神官方中文标 */
        .layer-4-logo {
          z-index: 4;
          position: absolute;
          top: 14px;
          right: 18px;
          width: 70px;
          transform: translateZ(6px) translate(calc(var(--raw-x, 0) * -4px), calc(var(--raw-y, 0) * -4px));
        }
        .genshin-cn-img {
          width: 100%;
          filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.8));
        }

        /* L5a & L5b: 双层反向全息镭射 */
        .layer-5a-foil-rainbow {
          z-index: 5;
          mix-blend-mode: color-dodge;
          opacity: var(--foil-op-a, 0.65);
          background: linear-gradient(
            115deg,
            transparent 0%,
            rgba(255, 80, 80, 0.6) 15%,
            rgba(255, 200, 50, 0.75) 30%,
            rgba(60, 240, 160, 0.7) 45%,
            rgba(50, 180, 255, 0.75) 60%,
            rgba(200, 80, 255, 0.7) 75%,
            transparent 100%
          );
          background-size: 250% 250%;
          background-repeat: no-repeat;
          /* 位置必须夹在 0% ~ 100%，否则渐变色块会滑出画幅，露出矩形硬边 */
          background-position:
            clamp(0%, calc(var(--pointer-x, 50%) * 1.5 - 25%), 100%)
            clamp(0%, calc(var(--pointer-y, 50%) * 1.5 - 25%), 100%);
          transform: translateZ(10px);
        }

        .layer-5b-foil-gold {
          z-index: 6;
          mix-blend-mode: color-dodge;
          opacity: var(--foil-op-b, 0.75);
          background: linear-gradient(
            -65deg,
            transparent 20%,
            rgba(255, 220, 110, 0.75) 47%,
            rgba(255, 255, 255, 0.95) 50%,
            rgba(255, 220, 110, 0.75) 53%,
            transparent 80%
          );
          background-size: 300% 300%;
          background-repeat: no-repeat;
          /* 反向移动：使用 100% 减去 pointer-x，同样夹在 0% ~ 100% 内防止色块出画幅 */
          background-position:
            clamp(0%, calc((100% - var(--pointer-x, 50%)) * 1.8 - 40%), 100%)
            clamp(0%, calc((100% - var(--pointer-y, 50%)) * 1.8 - 40%), 100%);
          transform: translateZ(14px);
        }

        /* L6: 中景雕花内框 (外投影让它浮在背景之上，强化夹层关系) */
        .layer-6-inner-frame {
          z-index: 7;
          inset: 16px;
          border: 1.5px solid rgba(220, 185, 120, 0.65);
          box-shadow:
            inset 0 0 12px rgba(0, 0, 0, 0.5),
            0 6px 16px rgba(0, 0, 0, 0.42);
          border-radius: 12px;
          transform: translateZ(18px);
        }
        .corner-crest {
          position: absolute;
          width: 22px;
          height: 22px;
          opacity: 0.85;
          filter: drop-shadow(0 0 4px rgba(255, 215, 0, 0.6));
        }
        .corner-crest.top-right { top: -11px; right: -11px; }
        .corner-crest.bottom-left { bottom: -11px; left: -11px; }
        .corner-crest.bottom-right { bottom: -11px; right: -11px; }

        /* L7: 核心阿贝多立绘 (overflow: hidden 保证立绘不越出卡牌画幅) */
        .layer-7-popout-character {
          z-index: 8;
          inset: 0;
          overflow: hidden;
          border-radius: inherit;
          /* 视差位移收敛到左右留白内，避免倾斜时贴边的指尖被裁切 */
          transform: translateZ(48px) translate(calc(var(--raw-x, 0) * 5px), calc(var(--raw-y, 0) * 4px));
          transition: transform 0.08s ease-out;
        }
        .albedo-popout-img {
          position: absolute;
          left: 50%;
          bottom: 146px; /* 底边压到 L10 弧形底座之后，下摆截断处被遮住 */
          /* 素材换为 2154x1320 宽画布后，按画布比例放大，使立绘内容维持原有尺寸 */
          width: calc(var(--card-w) * 1.81);
          height: auto;
          transform: translateX(-50%); /* 人物在原图中偏右，水平居中 */
          filter: drop-shadow(0 18px 24px rgba(0, 0, 0, 0.7));
          pointer-events: none;
        }

        /* L8: 炼金尘埃与悬浮金光 */
        .layer-8-geo-particles {
          z-index: 9;
          transform: translateZ(52px) translate(calc(var(--raw-x, 0) * 18px), calc(var(--raw-y, 0) * 14px));
        }
        .geo-sparkle {
          position: absolute;
          color: #ffde6a;
          text-shadow: 0 0 8px #ffb700;
          font-size: 18px;
          animation: sparkleFloat 2.5s ease-in-out infinite alternate;
        }
        .sp-1 { top: 90px; left: 35px; animation-delay: 0s; }
        .sp-2 { top: 160px; right: 40px; animation-delay: 0.8s; font-size: 22px; }
        .sp-3 { top: 220px; left: 55px; animation-delay: 1.6s; font-size: 14px; }
        @keyframes sparkleFloat {
          0% { transform: translateY(0) scale(0.9); opacity: 0.6; }
          100% { transform: translateY(-10px) scale(1.15); opacity: 1; }
        }

        /* L9: 飘洒岩结晶晶片 */
        .layer-9-crystal-shards {
          z-index: 10;
          transform: translateZ(58px);
        }
        .shard {
          position: absolute;
          width: 10px;
          height: 10px;
          background: linear-gradient(135deg, #ffe17d 0%, #d49a2a 100%);
          clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
          filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.6));
          animation: shardDrift 4.5s ease-in-out infinite;
        }
        .sh-1 { top: 130px; right: 65px; transform: rotate(15deg); }
        .sh-2 { top: 280px; left: 45px; animation-delay: -2s; transform: rotate(-30deg); }
        .sh-3 { top: 210px; right: 45px; animation-delay: -3.2s; transform: rotate(45deg); }
        @keyframes shardDrift {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(18px) rotate(35deg); }
        }

        /* L10: 底部弧形遮罩底座 (整齐遮挡立绘下半身)，顶边向下凹陷 */
        .layer-10-bottom-panel {
          z-index: 11;
          position: absolute;
          bottom: 14px;
          left: 14px;
          right: 14px;
          height: 155px;
          transform: translateZ(65px);
        }
        .bottom-panel-arc {
          display: block;
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 -10px 25px rgba(0, 0, 0, 0.7));
        }

        /* L11: 底部信息内容 */
        .layer-11-info-content {
          z-index: 12;
          position: absolute;
          bottom: 22px;
          left: 24px;
          right: 24px;
          text-align: center;
          transform: translateZ(75px);
          color: #fff;
        }
        .stars-cluster {
          margin-bottom: 4px;
        }
        .star-gold {
          color: #ffc83b;
          font-size: 17px;
          margin: 0 2px;
          text-shadow: 0 0 10px rgba(255, 190, 0, 0.85);
        }
        .char-name-block {
          font-size: 19px;
          font-weight: 700;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }
        .char-prefix {
          font-size: 14px;
          color: #ffde8a;
          margin-right: 4px;
        }
        .char-name {
          color: #ffffff;
        }
        .char-quote {
          font-size: 11px;
          color: #b8c4d9;
          line-height: 1.45;
          margin: 0 auto;
          max-width: 250px;
        }

        /* L12: 右下角岩元素金色圆徽 */
        .layer-12-element-badge {
          z-index: 13;
          position: absolute;
          bottom: 115px;
          right: 22px;
          width: 44px;
          height: 44px;
          transform: translateZ(82px);
        }
        .badge-ring {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(circle, #352c1e 0%, #15130f 100%);
          border: 2px solid #ffcc44;
          box-shadow: 0 0 12px rgba(255, 204, 68, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .geo-icon-img {
          width: 26px;
          height: 26px;
          filter: drop-shadow(0 0 4px #ffc107);
        }

        /* L13: 左上角 SSR 破框大标 */
        .layer-13-ssr-badge {
          z-index: 14;
          position: absolute;
          top: 14px;
          left: 16px;
          transform: translateZ(90px);
        }
        .ssr-text {
          /* 斜体字形墨迹会超出元素盒，而 background-clip: text 只在盒内绘制背景，
             因此用 padding 扩大绘制区并用负 margin 抵消位移，避免尾部 R 被裁切 */
          display: inline-block;
          padding: 6px 14px 8px 6px;
          margin: -6px -14px -8px -6px;
          font-family: Impact, sans-serif;
          font-size: 32px;
          font-style: italic;
          background: linear-gradient(135deg, #ffffff 0%, #ffdf58 45%, #ff8b00 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 2px 8px rgba(255, 140, 0, 0.85));
          letter-spacing: 1px;
        }

        /* L14: 全局玻璃高光 */
        .layer-14-glass-glare {
          z-index: 20;
          position: absolute;
          inset: 0;
          border-radius: inherit;
          background: radial-gradient(
            circle at var(--pointer-x, 50%) var(--pointer-y, 50%),
            rgba(255, 255, 255, 0.52) 0%,
            rgba(255, 255, 255, 0.16) 30%,
            transparent 62%
          );
          mix-blend-mode: overlay;
          pointer-events: none;
          transform: translateZ(98px);
        }

        /* 卡牌边缘倒角：左上受光、右下背光的固定斜面，配合倾斜产生实体厚度感 */
        .card-front::after {
          content: '';
          position: absolute;
          inset: 0;
          border-radius: 24px;
          pointer-events: none;
          z-index: 30;
          box-shadow:
            inset 3px 3px 5px rgba(255, 255, 255, 0.22),
            inset -4px -6px 14px rgba(0, 0, 0, 0.5);
        }

        /* ---------------------------------------------------- */
        /* 背面样式                                             */
        /* ---------------------------------------------------- */
        .back-base-border {
          position: absolute;
          inset: 4px;
          border: 2px solid #4a5c78;
          border-radius: 20px;
        }
        .back-gold-rim {
          position: absolute;
          inset: 10px;
          border: 2px solid #d4af37;
          border-radius: 16px;
        }
        .back-bg-pattern {
          position: absolute;
          inset: 0;
          opacity: 0.85;
        }
        .back-sunburst-lines {
          position: absolute;
          inset: 0;
          background: repeating-conic-gradient(from 0deg, transparent 0deg 18deg, rgba(212, 175, 55, 0.08) 18deg 20deg);
        }
        .back-center-disc {
          position: absolute;
          width: 190px;
          height: 190px;
          top: calc(50% - 120px);
          left: calc(50% - 95px);
          border-radius: 50%;
          border: 4px solid #d4af37;
          box-shadow: 0 0 25px rgba(212, 175, 55, 0.5), inset 0 0 15px rgba(0, 0, 0, 0.6);
          background: radial-gradient(circle, #1a233a 0%, #0c1220 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          transform: translateZ(25px);
        }
        .back-crest-backdrop {
          position: absolute;
          width: 140px;
          height: 140px;
          opacity: 0.22;
        }
        .back-crest-img {
          width: 100%;
          height: 100%;
        }
        .back-logo-wrap {
          position: relative;
          z-index: 2;
          width: 130px;
        }
        .back-logo-img {
          width: 100%;
          filter: drop-shadow(0 2px 8px rgba(0, 0, 0, 0.9));
        }
        .back-geo-accent {
          position: absolute;
          bottom: 12px;
          width: 24px;
          height: 24px;
        }
        .back-geo-img {
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 0 6px #ffcc44);
        }

        .back-quote-bar {
          position: absolute;
          bottom: 24px;
          left: 20px;
          right: 20px;
          background: rgba(20, 26, 42, 0.9);
          border: 1px solid #4a5c78;
          border-radius: 14px;
          padding: 10px 14px;
          display: flex;
          align-items: center;
          gap: 12px;
          transform: translateZ(35px);
        }
        .back-avatar-frame {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid #ffd700;
          overflow: hidden;
          flex-shrink: 0;
          background: #101524;
        }
        .back-avatar-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .back-quote-content {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .back-quote-title {
          font-size: 11px;
          font-weight: 600;
          color: #ffde8a;
        }
        .back-quote-text {
          font-size: 11px;
          color: #c9d5e8;
          line-height: 1.4;
          margin: 0;
        }

        /* 底部信息 */
        .card-meta-bar {
          margin-top: 18px;
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
        }
        .card-no {
          color: var(--color-graphite);
          font-weight: 600;
        }
        .card-hint {
          color: var(--color-ash);
        }
      `}</style>
    </div>
  );
};
