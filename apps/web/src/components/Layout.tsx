import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Navbar } from './Navbar';
import { VisitCounter } from './VisitCounter';

const FRIEND_LINKS = [
  { label: 'Vite', href: 'https://vite.dev/' },
  { label: 'React', href: 'https://react.dev/' },
  { label: 'GSAP', href: 'https://gsap.com/' },
];

const SITE_LINKS = [
  { label: '首页', to: '/' },
  { label: '工坊 Studio', to: '/studio' },
  { label: '模板库', to: '/templates' },
  { label: '编辑器', to: '/editor' },
];

const GITHUB_REPO_URL = 'https://github.com/otiyboom/star-r-card';

export const Layout: React.FC = () => {
  return (
    <div className="layout-root">
      <Navbar />
      <main className="layout-main">
        <Outlet />
      </main>
      <footer className="layout-footer">
        <div className="footer-container">
          <div className="footer-grid">
            <div className="footer-brand-block">
              <Link to="/" className="footer-brand">
                <span className="footer-brand-mark">
                  <Sparkles size={15} aria-hidden="true" />
                </span>
                <span className="footer-brand-name">Star Card</span>
              </Link>
              <p className="footer-desc">原神 SSR 3D 破框全息卡牌前端渲染方案</p>
            </div>

            <nav className="footer-col" aria-label="站点导航">
              <h3 className="footer-col-title">站点导航</h3>
              <div className="footer-col-list">
                {SITE_LINKS.map((link) => (
                  <Link key={link.to} className="footer-link" to={link.to}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>

            <nav className="footer-col" aria-label="友情链接">
              <h3 className="footer-col-title">友情链接</h3>
              <div className="footer-col-list">
                {FRIEND_LINKS.map((link) => (
                  <a
                    key={link.href}
                    className="footer-link"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </nav>

            <nav className="footer-col" aria-label="项目">
              <h3 className="footer-col-title">项目</h3>
              <div className="footer-col-list">
                <a
                  className="footer-link footer-github"
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.42 7.42 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
                    />
                  </svg>
                  GitHub 开源仓库
                </a>
              </div>
            </nav>
          </div>

          <div className="footer-bottom">
            <span className="footer-note">遵循 Awesomic 极简主义设计系统与 KISS 原则</span>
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
          margin-top: var(--section-gap);
          border-top: 1px solid var(--color-cloud);
          background-color: var(--surface-canvas);
        }
        .footer-container {
          max-width: var(--page-max-width);
          margin: 0 auto;
          padding: 56px 24px 28px;
          display: flex;
          flex-direction: column;
          gap: 32px;
        }
        .footer-grid {
          display: grid;
          grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr));
          gap: 32px;
        }
        .footer-brand-block {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          align-self: flex-start;
        }
        .footer-brand-mark {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 10px;
          background-color: var(--color-obsidian);
          color: var(--color-ember);
        }
        .footer-brand-name {
          font-size: 17px;
          font-weight: 700;
          letter-spacing: -0.02em;
          color: var(--color-obsidian);
        }
        .footer-desc {
          max-width: 260px;
          font-size: 13px;
          line-height: 1.65;
          color: var(--color-steel);
        }
        .footer-col {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .footer-col-title {
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--color-fog);
        }
        .footer-col-list {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }
        .footer-link {
          font-size: 13px;
          color: var(--color-iron);
          text-decoration: none;
          transition: color 0.15s ease;
        }
        .footer-link:hover {
          color: var(--color-obsidian);
        }
        .footer-github {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .footer-bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px 24px;
          flex-wrap: wrap;
          padding-top: 20px;
          border-top: 1px solid var(--color-cloud);
          font-size: 12px;
          color: var(--color-fog);
        }
        .visit-counter {
          font-variant-numeric: tabular-nums;
        }
        @media (max-width: 900px) {
          .footer-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 560px) {
          .footer-container {
            padding-top: 40px;
          }
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
      `}</style>
    </div>
  );
};
