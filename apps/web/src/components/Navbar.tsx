import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Sparkles, Layers, Sliders, LayoutGrid, FileText, Award, ChevronDown } from 'lucide-react';

export const Navbar: React.FC = () => {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);

  // 点击外部或按 Esc 关闭下拉
  useEffect(() => {
    if (!moreOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMoreOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [moreOpen]);

  return (
    <header className="navbar-root">
      <div className="navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="navbar-brand">
          <div className="brand-badge">
            <Sparkles size={16} className="brand-icon" />
          </div>
          <span className="brand-text">Star Card</span>
          <span className="badge-ember">SSR 3D</span>
        </Link>

        {/* Center Nav Links */}
        <nav className="navbar-links">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            首页
          </NavLink>
          <NavLink
            to="/studio"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <Layers size={15} />
            工坊 Studio
          </NavLink>
          <NavLink
            to="/templates"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutGrid size={15} />
            模板库
          </NavLink>
          <NavLink
            to="/manage"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <FileText size={15} />
            卡牌管理
          </NavLink>

          <div className="navbar-more" ref={moreRef}>
            <button
              ref={moreButtonRef}
              type="button"
              className={`nav-item ${moreOpen ? 'active' : ''}`}
              aria-haspopup="menu"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((open) => !open)}
            >
              更多
              <ChevronDown size={14} className="navbar-more__caret" />
            </button>

            {moreOpen && (
              <div className="navbar-more__menu" role="menu">
                <Link
                  to="/badge"
                  role="menuitem"
                  className="navbar-more__item"
                  onClick={() => setMoreOpen(false)}
                >
                  <span className="navbar-more__icon">
                    <Award size={15} />
                  </span>
                  <span>
                    <span className="navbar-more__label">徽章预览</span>
                    <span className="navbar-more__desc">马口铁徽章效果</span>
                  </span>
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Right CTA */}
        <div className="navbar-actions">
          <Link to="/editor" className="btn-primary-dark">
            <Sliders size={15} />
            打开编辑器
          </Link>
        </div>
      </div>

      <style>{`
        .navbar-root {
          position: sticky;
          top: 0;
          z-index: 1000;
          background-color: rgba(244, 244, 245, 0.85);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--color-cloud);
          height: 72px;
          display: flex;
          align-items: center;
        }
        .navbar-container {
          max-width: var(--page-max-width);
          width: 100%;
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .brand-badge {
          width: 32px;
          height: 32px;
          border-radius: 10px;
          background-color: var(--color-obsidian);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .brand-icon {
          color: var(--color-ember);
        }
        .brand-text {
          font-size: 18px;
          font-weight: 700;
          color: var(--color-obsidian);
          letter-spacing: -0.5px;
        }
        .navbar-links {
          display: flex;
          align-items: center;
          gap: 4px;
          background-color: rgba(255, 255, 255, 0.7);
          border: 1px solid var(--color-cloud);
          padding: 4px 6px;
          border-radius: var(--radius-pills);
        }
        .nav-item {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          color: var(--color-iron);
          border-radius: var(--radius-pills);
          transition: all 0.15s ease;
        }
        .nav-item:hover {
          color: var(--color-obsidian);
          background-color: var(--color-paper);
        }
        .nav-item.active {
          color: var(--color-obsidian);
          background-color: #fff;
          font-weight: 600;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }
        .navbar-more {
          position: relative;
        }
        .navbar-more__caret {
          transition: transform 180ms ease;
        }
        .navbar-more .nav-item[aria-expanded='true'] .navbar-more__caret {
          transform: rotate(180deg);
        }
        .navbar-more__menu {
          position: absolute;
          top: calc(100% + 12px);
          left: 50%;
          min-width: 200px;
          padding: 6px;
          background: #fff;
          border: 1px solid var(--color-cloud);
          border-radius: 14px;
          box-shadow: 0 18px 36px -14px rgba(9, 9, 11, 0.22), 0 4px 10px rgba(9, 9, 11, 0.06);
          transform: translateX(-50%);
          animation: navbarMoreIn 140ms ease-out;
          z-index: 10;
        }
        @keyframes navbarMoreIn {
          from { opacity: 0; transform: translate(-50%, -4px); }
          to { opacity: 1; transform: translate(-50%, 0); }
        }
        .navbar-more__item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px;
          border-radius: 10px;
          transition: background-color 140ms ease;
        }
        .navbar-more__item:hover {
          background: var(--color-paper);
        }
        .navbar-more__icon {
          display: grid;
          place-items: center;
          flex: 0 0 32px;
          width: 32px;
          height: 32px;
          border-radius: 9px;
          background: var(--color-paper);
          color: var(--color-iron);
        }
        .navbar-more__label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: var(--color-graphite);
          line-height: 1.2;
        }
        .navbar-more__desc {
          display: block;
          margin-top: 3px;
          font-size: 11px;
          color: var(--color-fog);
          line-height: 1.2;
        }
        @media (prefers-reduced-motion: reduce) {
          .navbar-more__caret,
          .navbar-more__item { transition: none; }
          .navbar-more__menu { animation: none; }
        }
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
      `}</style>
    </header>
  );
};
