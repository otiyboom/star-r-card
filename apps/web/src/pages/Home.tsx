import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Layers, Zap } from 'lucide-react';

export const Home: React.FC = () => {
  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-badge-wrap">
          <span className="badge-ember">
            <Sparkles size={12} />
            GENSHIN IMPACT × 3D SSR CARD
          </span>
        </div>
        <h1 className="hero-title">
          下一代卡牌视觉交互引擎，<br />
          破框立绘与双层镭射全息。
        </h1>
        <p className="hero-subtitle">
          立足于第一性原理与纯现代 CSS 3D GPU 合成技术。无重型 3D 引擎负担，60 FPS 流畅物理倾斜、正反面 180° 无缝翻转与动态彩虹光栅。
        </p>
        <div className="hero-cta-group">
          <Link to="/studio" className="btn-primary-dark hero-btn">
            进入 Studio 实时工坊
            <ArrowRight size={16} />
          </Link>
          <Link to="/templates" className="btn-ghost">
            浏览预设模板库
          </Link>
        </div>
      </section>

      {/* Feature Showcase Grid (Awesomic 36px Cards) */}
      <section className="features-grid">
        <div className="awesomic-card feature-card">
          <div className="feature-icon-wrap">
            <Layers size={22} />
          </div>
          <h3 className="feature-title">三明治破框遮挡体系</h3>
          <p className="feature-desc">
            14 层 Z-Index 精准层叠，角色头部与手臂破出中景边框，下半身自然隐入底部弧形底板，营造突破画面的前后景深。
          </p>
        </div>

        <div className="awesomic-card feature-card">
          <div className="feature-icon-wrap">
            <Sparkles size={22} />
          </div>
          <h3 className="feature-title">反向双层全息扫光</h3>
          <p className="feature-desc">
            基于颜色减淡（Color-Dodge）混合模式，多重周期彩虹光谱与金色光芒随陀螺仪/鼠标逆向位移，呈现真实 PVC 镭射镀膜质感。
          </p>
        </div>

        <div className="awesomic-card feature-card">
          <div className="feature-icon-wrap">
            <Zap size={22} />
          </div>
          <h3 className="feature-title">阻尼平滑与 3D 翻转</h3>
          <p className="feature-desc">
            内置 Lerp 物理滤波平滑算法，消除传感器微颤；支持前后双面无缝 3D 翻转，正反两面各自独立具备真实迎光高光。
          </p>
        </div>
      </section>

      {/* Placeholder Banner for Editorial Feel */}
      <section className="editorial-banner">
        <div className="banner-content">
          <span className="badge-pill">二创友好 · 自由扩展</span>
          <h2>阿贝多「白垩之子」SSR 专属示范现已上线</h2>
          <p>
            已接入原神蒙德城风车神圣徽记、岩元素印记与星盘夜空底图。可在 Studio 自由调试各项物理与着色器参数。
          </p>
        </div>
        <Link to="/studio" className="btn-primary-dark">
          立即体验阿贝多卡牌
        </Link>
      </section>

      <style>{`
        .home-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 60px 24px 80px;
        }
        .hero-section {
          text-align: center;
          max-width: 860px;
          margin: 0 auto 80px;
        }
        .hero-badge-wrap {
          margin-bottom: 24px;
        }
        .hero-title {
          font-size: 56px;
          line-height: 1.16;
          font-weight: 700;
          color: var(--color-obsidian);
          letter-spacing: -1.5px;
          margin-bottom: 24px;
        }
        .hero-subtitle {
          font-size: 16px;
          line-height: 1.6;
          color: var(--color-steel);
          margin-bottom: 36px;
          max-width: 680px;
          margin-left: auto;
          margin-right: auto;
        }
        .hero-cta-group {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
        }
        .hero-btn {
          padding: 14px 26px;
          font-size: 15px;
        }
        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 24px;
          margin-bottom: 80px;
        }
        .feature-card {
          display: flex;
          flex-direction: column;
          gap: 16px;
          transition: transform 0.2s ease, border-color 0.2s ease;
        }
        .feature-card:hover {
          transform: translateY(-3px);
          border-color: var(--color-mist);
        }
        .feature-icon-wrap {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          background-color: var(--color-paper);
          color: var(--color-obsidian);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .feature-title {
          font-size: 20px;
          font-weight: 600;
          color: var(--color-obsidian);
        }
        .feature-desc {
          font-size: 14px;
          line-height: 1.55;
          color: var(--color-fog);
        }
        .editorial-banner {
          background-color: #ffffff;
          border: 1px solid var(--color-cloud);
          border-radius: var(--radius-cards);
          padding: 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .banner-content {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 640px;
        }
        .banner-content h2 {
          font-size: 28px;
          font-weight: 700;
          color: var(--color-obsidian);
        }
        .banner-content p {
          font-size: 15px;
          color: var(--color-fog);
          line-height: 1.5;
        }
        @media (max-width: 900px) {
          .hero-title { font-size: 40px; }
          .features-grid { grid-template-columns: 1fr; }
          .editorial-banner { flex-direction: column; align-items: flex-start; gap: 24px; }
        }
      `}</style>
    </div>
  );
};
