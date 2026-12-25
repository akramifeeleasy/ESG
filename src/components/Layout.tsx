import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell, BookOpen, CalendarDays, Compass, LayoutDashboard, LibraryBig, Menu, Settings2, Sparkles, Users, X,
} from 'lucide-react';
import { useApp } from '../context';
import { currentDateLong, fmtNum, fmtPct } from '../lib/format';
import { daysUntil, dueMeta, isActionOverdue, openActions, readiness } from '../lib/esg';
import { Avatar, ForwardArrow } from './ui';

export default function Layout({ children }: { children: ReactNode }) {
  const { state, lang, t, tv, setLang } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setSidebarOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const close = () => setNotifOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [notifOpen]);

  const alerts = useMemo(() => {
    const list: { id: string; kind: 'deadline' | 'overdue'; clientId: string; title: string; sub: string; urgent: boolean }[] = [];
    for (const c of state.clients) {
      const days = daysUntil(c.deadline);
      const meta = dueMeta(c);
      if (days <= 21 && days >= 0) {
        list.push({
          id: `${c.id}-dl`, kind: 'deadline', clientId: c.id,
          title: t('topbar.alertDeadline', { client: tv(c.name) }),
          sub: t('topbar.alertDeadlineSub', { days: fmtNum(days, lang), p: fmtNum(Math.round(readiness(c)), lang) }),
          urgent: days <= 7,
        });
      }
      if (meta.overdueActions > 0) {
        list.push({
          id: `${c.id}-ov`, kind: 'overdue', clientId: c.id,
          title: t('topbar.alertOverdue', { client: tv(c.name), n: fmtNum(meta.overdueActions, lang) }),
          sub: t('topbar.alertOverdueSub'),
          urgent: true,
        });
      }
    }
    return list.sort((a, b) => Number(b.urgent) - Number(a.urgent)).slice(0, 5);
  }, [state.clients, lang, t, tv]);

  const navMain = [
    { to: '/', label: t('nav.dashboard'), icon: LayoutDashboard, end: true },
    { to: '/clients', label: t('nav.clients'), icon: Users, badge: fmtNum(state.clients.length, lang) },
    { to: '/library', label: t('nav.library'), icon: LibraryBig },
  ];
  const navResources = [
    { to: '/methodology', label: t('nav.methodology'), icon: Compass },
    { to: '/settings', label: t('nav.settings'), icon: Settings2 },
  ];

  return (
    <div className="app-shell">
      <div className={`sidebar-scrim ${sidebarOpen ? 'show' : ''}`} onClick={() => setSidebarOpen(false)} />
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <Link to="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 48 48" width="44" height="44">
              <circle cx="24" cy="24" r="21" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
              <ellipse cx="24" cy="24" rx="20" ry="8" fill="none" stroke="#f2c572" strokeWidth="1.8" transform="rotate(-28 24 24)" />
              <circle cx="37" cy="14" r="3.4" fill="#f2c572" />
              <path d="M24 31c-5-2-7-6-7-11 5 0 9 2 11 6-1 2-2 4-4 5Z" fill="#9fe3c2" />
              <path d="M24 31c0-5 2-9 6-11 1 5-1 9-6 11Z" fill="#e8f7ef" />
            </svg>
          </span>
          <span className="brand-text">
            <strong>{lang === 'fa' ? 'مدار' : 'Madar'} <em>ESG</em></strong>
            <small>{t('app.tagline')}</small>
          </span>
        </Link>

        <nav className="nav">
          <span className="nav-label">{t('nav.sectionMain')}</span>
          {navMain.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <item.icon size={19} strokeWidth={1.9} />
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </NavLink>
          ))}
          <span className="nav-label nav-label-2">{t('nav.sectionResources')}</span>
          {navResources.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <item.icon size={19} strokeWidth={1.9} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-note">
          <span className="note-icon"><Sparkles size={17} /></span>
          <strong>{t('sidebar.tipTitle')}</strong>
          <p>{t('sidebar.tipText')}</p>
          <Link to="/methodology" className="note-link">
            {t('sidebar.tipLink')} <ForwardArrow size={14} />
          </Link>
        </div>

        <div className="sidebar-firm">
          <span className="firm-avatar"><BookOpen size={17} /></span>
          <div>
            <strong>{tv(state.firmName) || t('app.firmFallback')}</strong>
            <small>{t('app.advisorEdition')}</small>
          </div>
        </div>
      </aside>

      <div className="main-col">
        <header className="topbar">
          <div className="topbar-start">
            <button type="button" className="icon-btn menu-btn" aria-label="menu" onClick={() => setSidebarOpen((v) => !v)}>
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="today-chip">
              <CalendarDays size={16} />
              <span>{t('topbar.today')}، {currentDateLong(lang)}</span>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="lang-switch" role="group" aria-label="language">
              <button type="button" className={lang === 'fa' ? 'active' : ''} onClick={() => setLang('fa')}>فا</button>
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
            </div>

            <div className="notif-wrap" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                className="icon-btn notif-btn"
                aria-label={t('topbar.notifications')}
                onClick={() => setNotifOpen((v) => !v)}
              >
                <Bell size={19} />
                {alerts.length > 0 && <span className="notif-dot" />}
              </button>
              {notifOpen && (
                <div className="notif-pop">
                  <div className="notif-head">
                    <strong>{t('topbar.notifications')}</strong>
                    <span className="count-pill">{fmtNum(alerts.length, lang)}</span>
                  </div>
                  {alerts.length === 0 ? (
                    <p className="notif-empty">{t('topbar.noAlerts')}</p>
                  ) : (
                    <div className="notif-list">
                      {alerts.map((a) => (
                        <button
                          type="button"
                          key={a.id}
                          className={`notif-item ${a.urgent ? 'urgent' : ''}`}
                          onClick={() => { setNotifOpen(false); navigate(`/clients/${a.clientId}/overview`); }}
                        >
                          <span className="notif-mark" />
                          <span>
                            <strong>{a.title}</strong>
                            <small>{a.sub}</small>
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  <Link to="/clients" className="notif-all" onClick={() => setNotifOpen(false)}>
                    {t('topbar.viewAll')} <ForwardArrow size={14} />
                  </Link>
                </div>
              )}
            </div>

            <span className="topbar-avatar">
              <Avatar member={state.team[0]} size={36} />
            </span>
          </div>
        </header>

        <main className="page">{children}</main>
      </div>
    </div>
  );
}
