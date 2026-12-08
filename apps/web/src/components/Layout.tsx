import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { VisitCounter } from './VisitCounter';

export const Layout: React.FC = () => {
  return (
    <div className="layout-root">
      <Navbar />
      <main className="layout-main">
        <Outlet />
      </main>
      <footer className="layout-footer">
        <div className="footer-container">
          <div className="footer-left">
            <span className="footer-brand">Star Card Studio</span>
            <span className="footer-desc">· 原神 SSR 3D 破框全息卡牌前端渲染方案</span>
          </div>
          <div className="footer-right">
            <span>遵循 Awesomic 极简主义设计系统与 KISS 原则</span>
            <VisitCounter />
          </div>
        </div>
      </footer>

      <style>{`
        .layout-root {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }
        .layout-main {
          flex: 1;
        }
        .layout-footer {
          border-top: 1px solid var(--color-cloud);
          background-color: #fafafa;
          padding: 24px 0;
          margin-top: 60px;
        }
        .footer-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 0 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          color: var(--color-steel);
        }
        .footer-right {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }
        .visit-counter {
          color: var(--color-steel);
          font-variant-numeric: tabular-nums;
        }
        .footer-brand {
          font-weight: 600;
          color: var(--color-graphite);
        }
        .footer-desc {
          margin-left: 6px;
        }
      `}</style>
    </div>
  );
};
