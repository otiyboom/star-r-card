import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Sparkles, Layers, Sliders, LayoutGrid } from 'lucide-react';

export const Navbar: React.FC = () => {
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
          {/*
          <NavLink
            to="/manage"
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <FileText size={15} />
            卡牌管理
          </NavLink>
          */}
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
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }
      `}</style>
    </header>
  );
};
