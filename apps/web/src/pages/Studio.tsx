import React, { useState } from 'react';
import { GenshinSSRCard } from '../components/GenshinSSRCard';
import {
  Rotate3d,
  Layers,
  Sparkles,
  Sliders,
  CheckCircle2,
  Eye,
} from 'lucide-react';

export const Studio: React.FC = () => {
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [isExploded, setIsExploded] = useState<boolean>(false);
  const [tiltSensitivity, setTiltSensitivity] = useState<number>(1.0);
  const [foilIntensity, setFoilIntensity] = useState<'subtle' | 'standard' | 'vivid'>('standard');

  const layersList = [
    { id: 1, name: 'L1: 底座双圈深灰金属外框', type: '结构层' },
    { id: 2, name: 'L2: 岩金呼吸外发光金属包边', type: '特效层' },
    { id: 3, name: 'L3: 深蓝紫原神星盘视差背景', type: '背景层' },
    { id: 4, name: 'L4: 右上原神书法官方 Logo', type: '品牌层' },
    { id: 5, name: 'L5: 反向双层全息镭射 (彩虹+金光)', type: '全息层' },
    { id: 6, name: 'L6: 中景雕花内框 (四角风车徽记)', type: '中景层' },
    { id: 7, name: 'L7: ★ 角色立绘破框层 (阿贝多)', type: '破框核心' },
    { id: 8, name: 'L8: 炼金尘埃与悬浮金光粒子', type: '微动效' },
    { id: 9, name: 'L9: 飘洒岩结晶晶片', type: '粒子层' },
    { id: 10, name: 'L10: 底部弧形遮罩底座 (遮挡下半身)', type: '遮罩层' },
    { id: 11, name: 'L11: 底部 5 星与名言信息内容', type: '信息层' },
    { id: 12, name: 'L12: 右下角金色岩元素徽章', type: '徽章层' },
    { id: 13, name: 'L13: 左上角 SSR 破框金色大标', type: '品阶层' },
    { id: 14, name: 'L14: 全局玻璃表面高光 (Glare)', type: '镜面覆膜' },
  ];

  return (
    <div className="studio-container">
      {/* Page Header */}
      <div className="studio-header">
        <div>
          <span className="badge-ember">INTERACTIVE STUDIO</span>
          <h1 className="studio-title">3D SSR 卡牌交互工坊</h1>
          <p className="studio-subtitle">
            基于「白垩之子 · 阿贝多」二创素材，高精度呈现 3D 破框、双层反向全息与三维翻转体系。
          </p>
        </div>

        <div className="studio-header-actions">
          <button
            className={`btn-ghost ${isFlipped ? 'active-ghost' : ''}`}
            onClick={() => setIsFlipped((prev) => !prev)}
          >
            <Rotate3d size={16} />
            {isFlipped ? '翻至正面 (Front)' : '翻至背面 (Back)'}
          </button>
          <button
            className={`btn-ghost ${isExploded ? 'active-ghost' : ''}`}
            onClick={() => setIsExploded((prev) => !prev)}
            title="将 14 个图层在 Z 轴空间拉开，观察三明治空间夹层"
          >
            <Layers size={16} />
            {isExploded ? '退出爆炸图' : '3D 夹层爆炸图'}
          </button>
        </div>
      </div>

      {/* Main Studio Workspace (Split View) */}
      <div className="studio-workspace">
        {/* Left: 3D Card Interactive Stage */}
        <div className="awesomic-card stage-card">
          <div className="stage-toolbar">
            <span className="stage-status-pill">
              <span className="live-dot" />
              {isFlipped ? '背面：一人之下/原神太极法阵' : '正面：阿贝多 SSR 破框全息'}
            </span>
            <span className="stage-hint">鼠标移动即时倾斜 · 支持手机陀螺仪</span>
          </div>

          <div className="card-center-stage">
            <GenshinSSRCard
              isFlipped={isFlipped}
              onFlipChange={setIsFlipped}
              isExploded={isExploded}
              tiltSensitivity={tiltSensitivity}
              foilIntensity={foilIntensity}
            />
          </div>

          <div className="stage-bottom-info">
            <div className="info-badge">
              <CheckCircle2 size={14} className="info-icon" />
              <span>纯现代 CSS 3D GPU 合成 · 零运行时卡顿</span>
            </div>
            <div className="info-badge">
              <Sparkles size={14} className="info-icon" />
              <span>Color-Dodge 颜色减淡双层全息</span>
            </div>
          </div>
        </div>

        {/* Right: Awesomic Control Panel */}
        <div className="studio-sidebar">
          {/* Controls Card */}
          <div className="awesomic-card control-card">
            <div className="control-card-header">
              <Sliders size={18} />
              <h3>物理与渲染调控</h3>
            </div>

            {/* Tilt Sensitivity */}
            <div className="control-group">
              <div className="control-label-row">
                <label>倾斜灵敏度 (Tilt)</label>
                <span className="control-val">{tiltSensitivity.toFixed(1)}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={tiltSensitivity}
                onChange={(e) => setTiltSensitivity(parseFloat(e.target.value))}
                className="range-input"
              />
            </div>

            {/* Foil Intensity */}
            <div className="control-group">
              <div className="control-label-row">
                <label>镭射全息反光强度 (Foil)</label>
              </div>
              <div className="pill-selector">
                <button
                  className={`pill-btn ${foilIntensity === 'subtle' ? 'selected' : ''}`}
                  onClick={() => setFoilIntensity('subtle')}
                >
                  微弱
                </button>
                <button
                  className={`pill-btn ${foilIntensity === 'standard' ? 'selected' : ''}`}
                  onClick={() => setFoilIntensity('standard')}
                >
                  标准
                </button>
                <button
                  className={`pill-btn ${foilIntensity === 'vivid' ? 'selected' : ''}`}
                  onClick={() => setFoilIntensity('vivid')}
                >
                  高亮炫彩
                </button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="control-group" style={{ marginBottom: 0 }}>
              <div className="control-label-row">
                <label>快捷交互操作</label>
              </div>
              <div className="action-buttons-grid">
                <button
                  className="btn-primary-dark btn-full"
                  onClick={() => setIsFlipped((prev) => !prev)}
                >
                  <Rotate3d size={15} />
                  一键翻转卡牌 ({isFlipped ? '正面' : '背面'})
                </button>
                <button
                  className={`btn-ghost btn-full ${isExploded ? 'active-ghost' : ''}`}
                  onClick={() => setIsExploded((prev) => !prev)}
                >
                  <Layers size={15} />
                  {isExploded ? '还原三明治夹层' : '查看 3D 爆炸拆解'}
                </button>
              </div>
            </div>
          </div>

          {/* 14-Layer Architecture Inspector */}
          <div className="awesomic-card layers-card">
            <div className="control-card-header">
              <Eye size={18} />
              <h3>14 层三明治架构清单</h3>
            </div>
            <p className="layers-tip">
              与前期解构笔记完全对齐，各层在 3D 空间具有独立的 TranslateZ 景深与视差权重：
            </p>
            <div className="layers-list">
              {layersList.map((layer) => (
                <div key={layer.id} className="layer-item-row">
                  <span className="layer-tag">{layer.type}</span>
                  <span className="layer-name">{layer.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .studio-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 40px 24px 80px;
        }
        .studio-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 36px;
        }
        .studio-title {
          font-size: 38px;
          font-weight: 700;
          color: var(--color-obsidian);
          margin: 12px 0 8px;
        }
        .studio-subtitle {
          font-size: 15px;
          color: var(--color-steel);
        }
        .studio-header-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .active-ghost {
          background-color: var(--color-obsidian) !important;
          color: #fff !important;
          border-color: var(--color-obsidian) !important;
        }
        .studio-workspace {
          display: grid;
          grid-template-columns: 1fr 380px;
          gap: 28px;
          align-items: start;
        }
        .stage-card {
          min-height: 680px;
          display: flex;
          flex-direction: column;
          background: #ffffff;
          position: relative;
        }
        .stage-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--color-cloud);
        }
        .stage-status-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: var(--color-graphite);
          background-color: var(--color-paper);
          padding: 6px 14px;
          border-radius: var(--radius-pills);
        }
        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--color-ember);
          box-shadow: 0 0 8px rgba(255, 90, 0, 0.6);
        }
        .stage-hint {
          font-size: 13px;
          color: var(--color-ash);
        }
        .card-center-stage {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 30px 0;
        }
        .stage-bottom-info {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 24px;
          padding-top: 20px;
          border-top: 1px solid var(--color-cloud);
        }
        .info-badge {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: var(--color-steel);
        }
        .info-icon {
          color: var(--color-ember);
        }
        .studio-sidebar {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .control-card, .layers-card {
          padding: 24px;
        }
        .control-card-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          color: var(--color-obsidian);
        }
        .control-card-header h3 {
          font-size: 17px;
          font-weight: 600;
        }
        .control-group {
          margin-bottom: 22px;
        }
        .control-label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          font-weight: 500;
          color: var(--color-graphite);
          margin-bottom: 10px;
        }
        .control-val {
          font-weight: 600;
          color: var(--color-ember);
          font-family: monospace;
        }
        .range-input {
          width: 100%;
          accent-color: var(--color-obsidian);
          cursor: pointer;
        }
        .pill-selector {
          display: flex;
          gap: 6px;
          background-color: var(--color-paper);
          padding: 4px;
          border-radius: var(--radius-pills);
        }
        .pill-btn {
          flex: 1;
          padding: 7px 12px;
          font-size: 13px;
          font-weight: 500;
          color: var(--color-steel);
          border-radius: var(--radius-pills);
          transition: all 0.15s ease;
        }
        .pill-btn.selected {
          background-color: #fff;
          color: var(--color-obsidian);
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }
        .action-buttons-grid {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .btn-full {
          width: 100%;
        }
        .layers-tip {
          font-size: 13px;
          color: var(--color-fog);
          line-height: 1.5;
          margin-bottom: 16px;
        }
        .layers-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 290px;
          overflow-y: auto;
          padding-right: 6px;
        }
        .layer-item-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          background-color: var(--color-paper);
          border-radius: 10px;
          font-size: 12px;
        }
        .layer-tag {
          font-size: 11px;
          font-weight: 600;
          padding: 2px 6px;
          background-color: #fff;
          border-radius: 6px;
          color: var(--color-steel);
          white-space: nowrap;
        }
        .layer-name {
          color: var(--color-graphite);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        @media (max-width: 1024px) {
          .studio-workspace { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};
