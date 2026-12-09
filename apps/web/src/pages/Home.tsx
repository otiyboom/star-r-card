import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Badge, CreditCard, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface Integration {
  name: string;
  desc: string;
  to: string;
  icon: LucideIcon;
}

const integrations: Integration[] = [
  {
    name: '原神二创卡牌',
    desc: '卡面、卡背与角色立绘的 3D 破框展示，支持倾斜与翻转。',
    to: '/editor',
    icon: CreditCard,
  },
  {
    name: '马口铁徽章',
    desc: '凸面金属质感、边缘高光与随视角移动的表面扫光。',
    to: '/badge',
    icon: Badge,
  },
  {
    name: '全息卡牌',
    desc: '彩虹镭射、闪粉、镜面高光与清漆层叠加的稀有度变体。',
    to: '/card-pack',
    icon: Sparkles,
  },
];

export const Home: React.FC = () => {
  return (
    <div className="home-container">
      <p className="home__eyebrow">STAR CARD STUDIO</p>
      <h1 className="home__title">项目集成内容</h1>
      <p className="home__lead">
        以 3D 卡牌与材质光效为核心的前端演示，目前集成了以下三类内容，点击卡片进入对应页面体验。
      </p>

      <ul className="home__list">
        {integrations.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.name}>
              <Link to={item.to} className="home__item">
                <span className="home__item-icon">
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h2 className="home__item-name">{item.name}</h2>
                <p className="home__item-desc">{item.desc}</p>
                <ArrowRight className="home__item-arrow" size={16} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>

      <style>{`
        .home-container {
          max-width: var(--page-max-width);
          min-height: 100vh;
          margin: 0 auto;
          padding: 80px 24px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        .home__eyebrow {
          margin-bottom: 14px;
          font-size: 12px;
          letter-spacing: 0.24em;
          color: var(--color-fog);
        }
        .home__title {
          margin-bottom: 14px;
          font-size: 44px;
          font-weight: 700;
          line-height: 1.1;
          letter-spacing: -0.03em;
          color: var(--color-obsidian);
        }
        .home__lead {
          max-width: 600px;
          font-size: 16px;
          line-height: 1.75;
          color: var(--color-steel);
        }
        .home__list {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 14px;
          margin-top: 36px;
          list-style: none;
        }
        .home__item {
          position: relative;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 20px 20px 38px;
          border: 1px solid var(--color-cloud);
          border-radius: 18px;
          background: #fff;
          transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
        }
        .home__item:hover {
          border-color: var(--color-mist);
          box-shadow: 0 12px 24px -14px rgba(9, 9, 11, 0.25);
          transform: translateY(-2px);
        }
        .home__item:focus-visible {
          outline: 2px solid var(--color-obsidian);
          outline-offset: 3px;
        }
        .home__item-icon {
          display: grid;
          place-items: center;
          width: 36px;
          height: 36px;
          margin-bottom: 14px;
          border-radius: 10px;
          background: var(--color-paper);
          color: var(--color-iron);
          transition: color 0.15s ease;
        }
        .home__item:hover .home__item-icon {
          color: var(--color-obsidian);
        }
        .home__item-name {
          margin-bottom: 8px;
          font-size: 16px;
          font-weight: 700;
          color: var(--color-graphite);
        }
        .home__item-desc {
          font-size: 13px;
          line-height: 1.65;
          color: var(--color-steel);
        }
        .home__item-arrow {
          position: absolute;
          right: 20px;
          bottom: 16px;
          color: var(--color-ash);
          transition: transform 0.15s ease, color 0.15s ease;
        }
        .home__item:hover .home__item-arrow {
          transform: translateX(3px);
          color: var(--color-obsidian);
        }
        @media (max-width: 780px) {
          .home-container { padding: 56px 24px; }
          .home__title { font-size: 34px; }
          .home__list { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
