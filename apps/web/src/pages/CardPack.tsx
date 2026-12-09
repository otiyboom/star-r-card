import React from 'react';
import { Link } from 'react-router-dom';
import { CardPackStage } from '../components/cardPack/CardPackStage';
import { CARD_PACK } from '../components/cardPack/cardPackData';
import type { CardRarity } from '../components/cardPack/cardPackData';

interface TierInfo {
  id: CardRarity;
  label: string;
  en: string;
  mark: string;
  accent: string;
  blurb: string;
  details: string[];
}

const tiers: TierInfo[] = [
  {
    id: 'common',
    label: '普通',
    en: 'Common',
    mark: '●',
    accent: '#a9a49a',
    blurb: '镭射只收在画框窗口内，闪粉固定不随倾斜重绘。',
    details: ['窗口内闪粉 mask', '固定光位，性能开销最低', '不覆盖整卡的整面全息'],
  },
  {
    id: 'rare',
    label: '稀有',
    en: 'Rare',
    mark: '◆',
    accent: '#3b478f',
    blurb: '整卡铺满彩虹镭射，叠加闪粉、镜面高光与清漆。',
    details: ['整面彩虹镭射随倾斜滑动', '闪粉颗粒 + 镜面高光', '清漆热点与玻璃窗反光'],
  },
  {
    id: 'ultra',
    label: '超稀有',
    en: 'Ultra rare',
    mark: '★',
    accent: '#d6a43a',
    blurb: '金色包边之上再叠放射棱镜光条，overlay 混合最炫。',
    details: ['放射状棱镜光条', '镭射改用 overlay 混合', '高光与热点强度最高'],
  },
];

export const CardPack: React.FC = () => (
  <div className="card-pack-page">
    <div className="card-pack-page__inner">
      <Link to="/" className="card-pack-page__back">
        <span aria-hidden="true">←</span>
        返回首页
      </Link>

      <header className="card-pack-page__header">
        <span className="badge-ember">RARITY VARIANTS</span>
        <h1 className="card-pack-page__title">稀有度卡包</h1>
        <p className="card-pack-page__subtitle">
          同一套卡牌骨架，用 3 档稀有度配置驱动镭射、闪粉、镜面高光与清漆；移动指针倾斜卡牌，悬停或点击查看角色反应。
        </p>
        <div className="card-pack-page__meta">
          <span className="badge-pill">{CARD_PACK.length} 张卡</span>
          <span className="badge-pill">3 档稀有度</span>
          <span className="badge-pill">单组件 + 预设配置</span>
        </div>
      </header>

      <CardPackStage />

      <section className="rarity-legend" aria-label="稀有度说明">
        {tiers.map(({ id, label, en, mark, accent, blurb }) => {
          const count = CARD_PACK.filter((card) => card.rarity === id).length;
          return (
            <article key={id} className="rarity-legend__card">
              <div className="rarity-legend__top">
                <span className="rarity-legend__mark" style={{ color: accent }}>{mark}</span>
                <span className="rarity-legend__name">{label}</span>
                <span className="rarity-legend__en">{en}</span>
                <span className="rarity-legend__count">{count} 张</span>
              </div>
              <div className={`rarity-legend__swatch rarity-legend__swatch--${id}`} />
              <p className="rarity-legend__blurb">{blurb}</p>
            </article>
          );
        })}
      </section>

      <aside className="card-pack-footer" aria-label="来源与离线说明">
        <div className="card-pack-footer__item">
          <span className="card-pack-footer__eyebrow">ORIGINAL PROJECT</span>
          <h2 className="card-pack-footer__title">原项目</h2>
          <p className="card-pack-footer__text">
            本页面基于 holo.yashb.xyz 的项目源代码修改而来。
          </p>
          <a
            className="card-pack-footer__link"
            href="https://holo.yashb.xyz/"
            target="_blank"
            rel="noopener noreferrer"
          >
            打开 holo.yashb.xyz
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="card-pack-footer__item">
          <span className="card-pack-footer__eyebrow">OFFLINE SAVE</span>
          <h2 className="card-pack-footer__title">保存为离线 HTML</h2>
          <p className="card-pack-footer__text">
            打开原站后按 <kbd>Ctrl</kbd> + <kbd>S</kbd>（macOS 为 <kbd>⌘</kbd> + <kbd>S</kbd>），
            保存类型选择「网页，仅 HTML」，即可得到一个资源内嵌、可离线直接运行的 HTML 文件。
          </p>
        </div>
      </aside>
    </div>

    <style>{`
      .card-pack-page {
        min-height: 100vh;
        background: radial-gradient(120% 70% at 50% 0%, #faf9f6 0%, #f4f4f5 55%, #ececee 100%);
      }
      .card-pack-page__inner {
        max-width: var(--page-max-width);
        margin: 0 auto;
        padding: 28px 24px 72px;
      }
      .card-pack-page__back {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 8px 14px;
        margin-bottom: 20px;
        border: 1px solid var(--color-mist);
        border-radius: var(--radius-pills);
        background: rgba(255, 255, 255, 0.72);
        font-size: 13px;
        font-weight: 500;
        color: var(--color-steel);
        transition: all 0.15s ease;
      }
      .card-pack-page__back:hover {
        background: #fff;
        border-color: var(--color-ash);
        color: var(--color-obsidian);
      }
      .card-pack-page__header {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 28px;
      }
      .card-pack-page__title {
        font-size: 38px;
        font-weight: 700;
        line-height: 1.1;
        letter-spacing: -0.02em;
        color: var(--color-obsidian);
      }
      .card-pack-page__subtitle {
        max-width: 680px;
        font-size: 15px;
        line-height: 1.7;
        color: var(--color-steel);
      }
      .card-pack-page__meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 2px;
      }
      .rarity-legend {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
        margin-top: 24px;
      }
      .rarity-legend__card {
        padding: 20px;
        border: 1px solid var(--color-cloud);
        border-radius: 20px;
        background: #fff;
      }
      .rarity-legend__top {
        display: flex;
        align-items: baseline;
        gap: 8px;
      }
      .rarity-legend__mark {
        font-size: 18px;
        line-height: 1;
      }
      .rarity-legend__name {
        font-size: 16px;
        font-weight: 700;
        color: var(--color-graphite);
      }
      .rarity-legend__en {
        font-size: 11px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--color-fog);
      }
      .rarity-legend__count {
        margin-left: auto;
        font-size: 12px;
        color: var(--color-fog);
        white-space: nowrap;
      }
      .rarity-legend__swatch {
        height: 8px;
        margin: 14px 0 12px;
        border: 1px solid rgba(0, 0, 0, 0.05);
        border-radius: 999px;
      }
      .rarity-legend__swatch--common {
        background: linear-gradient(165deg, #fdfcf9, #ebe8e1);
      }
      .rarity-legend__swatch--rare {
        background: linear-gradient(165deg, #272d63, #11142e);
      }
      .rarity-legend__swatch--ultra {
        background: linear-gradient(135deg, #f9e7a8, #d6a43a 28%, #fff2c4 50%, #c38a26 72%, #f4d57e);
      }
      .rarity-legend__blurb {
        margin-bottom: 10px;
        font-size: 13px;
        line-height: 1.6;
        color: var(--color-graphite);
      }
      .rarity-legend__list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        list-style: none;
      }
      .rarity-legend__list li {
        position: relative;
        padding-left: 14px;
        font-size: 12px;
        line-height: 1.5;
        color: var(--color-steel);
      }
      .rarity-legend__list li::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.55em;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        background: var(--color-mist);
      }
      .card-pack-footer {
        display: grid;
        grid-template-columns: 1.05fr 1fr;
        margin-top: 20px;
        overflow: hidden;
        border: 1px solid var(--color-cloud);
        border-radius: 20px;
        background: #fff;
      }
      .card-pack-footer__item {
        padding: 22px 24px;
      }
      .card-pack-footer__item + .card-pack-footer__item {
        border-left: 1px solid var(--color-cloud);
      }
      .card-pack-footer__eyebrow {
        font-size: 11px;
        letter-spacing: 0.18em;
        color: var(--color-fog);
      }
      .card-pack-footer__title {
        margin: 8px 0;
        font-size: 16px;
        font-weight: 700;
        color: var(--color-graphite);
      }
      .card-pack-footer__text {
        font-size: 13px;
        line-height: 1.7;
        color: var(--color-steel);
      }
      .card-pack-footer__text kbd {
        display: inline-block;
        padding: 1px 6px;
        border: 1px solid var(--color-mist);
        border-bottom-width: 2px;
        border-radius: 6px;
        background: var(--color-paper);
        font-family: inherit;
        font-size: 12px;
        color: var(--color-graphite);
      }
      .card-pack-footer__link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        margin-top: 14px;
        padding: 8px 14px;
        border-radius: var(--radius-pills);
        background: var(--color-obsidian);
        font-size: 13px;
        font-weight: 500;
        color: #fff;
        transition: background 0.15s ease, transform 0.15s ease;
      }
      .card-pack-footer__link:hover {
        background: #1a1a1f;
        transform: translateY(-1px);
      }
      @media (max-width: 720px) {
        .card-pack-footer { grid-template-columns: 1fr; }
        .card-pack-footer__item + .card-pack-footer__item {
          border-left: 0;
          border-top: 1px solid var(--color-cloud);
        }
      }
      @media (max-width: 860px) {
        .card-pack-page__title { font-size: 30px; }
        .rarity-legend { grid-template-columns: 1fr; }
      }
    `}</style>
  </div>
);
