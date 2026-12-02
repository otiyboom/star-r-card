import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, SlidersHorizontal, ArrowUpRight, Search } from 'lucide-react';

export const Manage: React.FC = () => {
  return (
    <div className="manage-container">
      {/* Header & Stats */}
      <div className="manage-header">
        <div>
          <span className="badge-ember">COLLECTION MANAGEMENT</span>
          <h1 className="manage-title">卡牌资产管理</h1>
          <p className="manage-subtitle">
            查看与管理已生成的 3D SSR 卡牌作品、图层分片与材质配置。
          </p>
        </div>
        <Link to="/studio" className="btn-primary-dark">
          <Plus size={16} />
          新建卡牌项目
        </Link>
      </div>

      {/* Awesomic Stats Block (as specified in DESIGN_Awesomic.md) */}
      <div className="stats-row">
        <div className="awesomic-card stat-block">
          <div className="stat-number">01</div>
          <div className="stat-meta">
            <span className="stat-label">已交付生产卡牌</span>
            <span className="stat-sub">「白垩之子」阿贝多 (SSR)</span>
          </div>
        </div>
        <div className="awesomic-card stat-block">
          <div className="stat-number">14</div>
          <div className="stat-meta">
            <span className="stat-label">规范化独立图层</span>
            <span className="stat-sub">自底向上 3D 景深分片</span>
          </div>
        </div>
        <div className="awesomic-card stat-block">
          <div className="stat-number">60<small style={{ fontSize: '24px' }}>FPS</small></div>
          <div className="stat-meta">
            <span className="stat-label">GPU 渲染性能</span>
            <span className="stat-sub">纯现代 CSS 3D 无运行时卡顿</span>
          </div>
        </div>
      </div>

      {/* Filter and Table List (Placeholder) */}
      <div className="awesomic-card list-card">
        <div className="list-toolbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="搜索角色名、卡牌编号或元素..."
              className="search-input"
              disabled
            />
          </div>
          <div className="toolbar-actions">
            <button className="btn-ghost">
              <SlidersHorizontal size={14} />
              筛选器 (全部元素)
            </button>
          </div>
        </div>

        <table className="manage-table">
          <thead>
            <tr>
              <th>卡牌编号</th>
              <th>角色 / 称号</th>
              <th>品质</th>
              <th>元素属性</th>
              <th>图层状态</th>
              <th>最后编辑</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="code-font">NO.4449</td>
              <td className="character-col">
                <div className="char-avatar" />
                <div>
                  <strong>阿贝多</strong>
                  <div className="char-title">白垩之子</div>
                </div>
              </td>
              <td><span className="badge-ember">SSR 5★</span></td>
              <td>岩元素 (Geo)</td>
              <td><span className="badge-pill">14层就绪 · 支持翻转</span></td>
              <td>2026-11-29</td>
              <td>
                <Link to="/studio" className="table-action-link">
                  进入工坊查看
                  <ArrowUpRight size={14} />
                </Link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <style>{`
        .manage-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 60px 24px 80px;
        }
        .manage-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 40px;
        }
        .manage-title {
          font-size: 40px;
          font-weight: 700;
          color: var(--color-obsidian);
          margin: 12px 0 8px;
        }
        .manage-subtitle {
          font-size: 15px;
          color: var(--color-steel);
        }
        .stats-row {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-bottom: 32px;
        }
        .stat-block {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 24px 28px;
        }
        .stat-number {
          font-size: 48px;
          font-weight: 700;
          color: var(--color-obsidian);
          line-height: 1;
        }
        .stat-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .stat-label {
          font-size: 15px;
          font-weight: 600;
          color: var(--color-graphite);
        }
        .stat-sub {
          font-size: 13px;
          color: var(--color-ash);
        }
        .list-card {
          padding: 0;
          overflow: hidden;
        }
        .list-toolbar {
          padding: 20px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--color-cloud);
        }
        .search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          background-color: var(--color-paper);
          border: 1px solid var(--color-cloud);
          border-radius: var(--radius-inputs);
          padding: 8px 16px;
          width: 320px;
        }
        .search-icon {
          color: var(--color-ash);
        }
        .search-input {
          border: none;
          background: none;
          outline: none;
          font-size: 14px;
          width: 100%;
        }
        .manage-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 14px;
          text-align: left;
        }
        .manage-table th {
          padding: 14px 24px;
          background-color: #fafafa;
          color: var(--color-steel);
          font-weight: 500;
          border-bottom: 1px solid var(--color-cloud);
        }
        .manage-table td {
          padding: 18px 24px;
          border-bottom: 1px solid var(--color-cloud);
          color: var(--color-graphite);
        }
        .code-font {
          font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
          color: var(--color-steel);
        }
        .character-col {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .char-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: url('/assets/genshin/albedo-avatar.webp') center / cover no-repeat;
          border: 1.5px solid var(--color-mist);
        }
        .char-title {
          font-size: 12px;
          color: var(--color-ash);
        }
        .table-action-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 500;
          color: var(--color-obsidian);
        }
        .table-action-link:hover {
          color: var(--color-ember);
        }
        @media (max-width: 768px) {
          .stats-row { grid-template-columns: 1fr; }
          .manage-header { flex-direction: column; gap: 16px; }
        }
      `}</style>
    </div>
  );
};
