import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export const Templates: React.FC = () => {
  const templates = [
    {
      id: 'albedo-geo',
      name: '白垩之子 · 阿贝多',
      element: '岩元素 (Geo)',
      region: '蒙德城 (Mondstadt)',
      rarity: 'SSR 5-Star',
      desc: '风车中景内框、金岩全息扫光、三维立绘头部破框，已在 Studio 中完整实现。',
      active: true,
    },
    {
      id: 'zhongli-geo',
      name: '尘世闲游 · 钟离',
      element: '岩元素 (Geo)',
      region: '璃月港 (Liyue)',
      rarity: 'SSR 5-Star',
      desc: '岩脊方正内框、玄黑与金琥珀双色渐变全息、天动万象背板暗纹。',
      active: false,
    },
    {
      id: 'raiden-electro',
      name: '一心净土 · 雷电将军',
      element: '雷元素 (Electro)',
      region: '稻妻城 (Inazuma)',
      rarity: 'SSR 5-Star',
      desc: '三巴纹紫色雕花、电弧穿梭动态微动效、无想之一刀折射光斑。',
      active: false,
    },
    {
      id: 'furina-hydro',
      name: '不休独舞 · 芙宁娜',
      element: '水元素 (Hydro)',
      region: '枫丹廷 (Fontaine)',
      rarity: 'SSR 5-Star',
      desc: '欧式剧场浮雕、水珠飞溅粒子层、黑白双子礼服破框质感。',
      active: false,
    },
  ];

  return (
    <div className="templates-container">
      <div className="templates-header">
        <div>
          <span className="badge-ember">TEMPLATE LIBRARY</span>
          <h1 className="templates-title">Genshin Impact二创卡牌模板库</h1>
          <p className="templates-subtitle">
            精选提瓦特各地区风格模板，预设 Z-Index 夹层、元素徽标与定制全息光谱。
          </p>
        </div>
      </div>

      <div className="templates-grid">
        {templates.map((tpl) => (
          <div key={tpl.id} className="awesomic-card template-card">
            <div className="template-top">
              <span className="template-element">{tpl.element}</span>
              <span className={tpl.active ? 'badge-ember' : 'badge-pill'}>
                {tpl.rarity}
              </span>
            </div>
            <h3 className="template-name">{tpl.name}</h3>
            <p className="template-region">{tpl.region}</p>
            <p className="template-desc">{tpl.desc}</p>
            <div className="template-footer">
              {tpl.active ? (
                <Link to="/studio" className="btn-primary-dark btn-sm">
                  在 Studio 中加载
                  <ArrowRight size={14} />
                </Link>
              ) : (
                <span className="badge-pill">模板研发中</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .templates-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 60px 24px 80px;
        }
        .templates-header {
          margin-bottom: 48px;
        }
        .templates-title {
          font-size: 40px;
          font-weight: 700;
          color: var(--color-obsidian);
          margin: 12px 0 8px;
        }
        .templates-subtitle {
          font-size: 15px;
          color: var(--color-steel);
        }
        .templates-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 24px;
        }
        .template-card {
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: all 0.2s ease;
        }
        .template-card:hover {
          transform: translateY(-2px);
          border-color: var(--color-mist);
        }
        .template-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .template-element {
          font-size: 13px;
          font-weight: 600;
          color: var(--color-ember);
        }
        .template-name {
          font-size: 22px;
          font-weight: 700;
          color: var(--color-obsidian);
        }
        .template-region {
          font-size: 13px;
          color: var(--color-ash);
        }
        .template-desc {
          font-size: 14px;
          line-height: 1.5;
          color: var(--color-fog);
          margin: 8px 0 16px;
        }
        .template-footer {
          margin-top: auto;
        }
        .btn-sm {
          padding: 8px 14px;
          font-size: 13px;
        }
        @media (max-width: 768px) {
          .templates-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
