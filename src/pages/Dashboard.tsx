import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle, ArrowUpLeft, CalendarDays, CheckCircle2, ChevronLeft, FileText, FolderKanban, Gauge, Plus, Users,
} from 'lucide-react';
import { useApp } from '../context';
import { fmtDate, fmtNum, fmtPct, timeAgo } from '../lib/format';
import {
  actionProgressValue, activityText, daysUntil, dueMeta, gapCoverage, isActionOverdue, openActions, portfolioAvgReadiness,
  readiness, stageSummary,
} from '../lib/esg';
import { stageColor } from '../data/content';
import { Avatar, ForwardArrow, PillarBadge, Ring, StageBadge } from '../components/ui';
import ClientFormModal from '../components/ClientFormModal';

export default function Dashboard() {
  const { state, lang, t, tv } = useApp();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);

  const clients = state.clients;
  const avg = portfolioAvgReadiness(clients);
  const industries = new Set(clients.map((c) => c.industry)).size;
  const allOpen = clients.flatMap((c) => openActions(c).map((a) => ({ c, a })));
  const overdueAll = clients.flatMap((c) => openActions(c).filter(isActionOverdue).map((a) => ({ c, a })));
  const reportsTotal = clients.reduce((acc, c) => acc + c.reports.length, 0);
  const clientsWithReports = clients.filter((c) => c.reports.length > 0).length;

  const pipeline = stageSummary(state);
  const total = clients.length;

  const portfolio = useMemo(
    () => [...clients].sort((a, b) => readiness(b) - readiness(a)),
    [clients]
  );

  const deadlines = useMemo(
    () => [...clients].sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4),
    [clients]
  );

  const attention = useMemo(
    () => allOpen
      .sort((x, y) => {
        const ox = isActionOverdue(x.a) ? 0 : 1;
        const oy = isActionOverdue(y.a) ? 0 : 1;
        if (ox !== oy) return ox - oy;
        return x.a.due.localeCompare(y.a.due);
      })
      .slice(0, 4),
    [allOpen]
  );

  const activity = state.activity.slice(0, 5);

  const donut = useMemo(() => {
    const r = 54;
    const c = 2 * Math.PI * r;
    let offset = 0;
    return pipeline.filter((p) => p.count > 0).map((p) => {
      const len = (p.count / Math.max(1, total)) * c;
      const seg = { ...p, len: Math.max(2, len - 3), offset, r, c };
      offset += len;
      return seg;
    });
  }, [pipeline, total]);

  if (!clients.length) {
    return (
      <div className="page-enter">
        <div className="page-head">
          <div>
            <span className="eyebrow">{t('dashboard.eyebrow')}</span>
            <h1>{t('dashboard.title')}</h1>
            <p>{t('dashboard.subtitle')}</p>
          </div>
        </div>
        <div className="card empty-hero">
          <div className="empty-icon"><FolderKanban size={24} /></div>
          <h2>{t('empty.title')}</h2>
          <p>{t('empty.text')}</p>
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={17} />{t('empty.cta')}</button>
        </div>
        <ClientFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={(id) => navigate(`/clients/${id}/overview`)} />
      </div>
    );
  }

  return (
    <div className="page-enter">
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('dashboard.eyebrow')}</span>
          <h1>{t('dashboard.title')}</h1>
          <p>{t('dashboard.subtitle')}</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={17} />{t('dashboard.addClient')}</button>
        </div>
      </div>

      <section className="kpi-grid">
        <div className="card kpi">
          <div className="kpi-top"><span className="kpi-icon green"><FolderKanban size={19} /></span><span className="kpi-trend">{fmtPct(avg, lang)}</span></div>
          <strong className="kpi-value">{fmtNum(clients.length, lang)}</strong>
          <span className="kpi-label">{t('dashboard.kpi.clients')}</span>
          <small>{t('dashboard.kpi.clientsNote', { n: fmtNum(industries, lang) })}</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top"><span className="kpi-icon gold"><Gauge size={19} /></span></div>
          <strong className="kpi-value">{fmtPct(avg, lang)}</strong>
          <span className="kpi-label">{t('dashboard.kpi.readiness')}</span>
          <small>{t('dashboard.kpi.readinessNote', { n: fmtNum(clients.length, lang) })}</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top"><span className={`kpi-icon ${overdueAll.length ? 'red' : 'blue'}`}><CheckCircle2 size={19} /></span>{overdueAll.length > 0 && <span className="kpi-alert">{t('common.overdue')}</span>}</div>
          <strong className="kpi-value">{fmtNum(allOpen.length, lang)}</strong>
          <span className="kpi-label">{t('dashboard.kpi.openActions')}</span>
          <small className={overdueAll.length ? 'text-red' : ''}>{overdueAll.length ? t('dashboard.kpi.openActionsNote', { n: fmtNum(overdueAll.length, lang) }) : t('dashboard.kpi.allOnTrack')}</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top"><span className="kpi-icon blue"><FileText size={19} /></span></div>
          <strong className="kpi-value">{fmtNum(reportsTotal, lang)}</strong>
          <span className="kpi-label">{t('dashboard.kpi.reports')}</span>
          <small>{t('dashboard.kpi.reportsNote', { n: fmtNum(clientsWithReports, lang) })}</small>
        </div>
      </section>

      <section className="dash-grid">
        <div className="card portfolio-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('portfolio.title')}</h2>
              <p className="card-sub">{t('portfolio.sub')}</p>
            </div>
            <Link to="/clients" className="text-link">{t('nav.clients')} <ForwardArrow size={14} /></Link>
          </div>
          <div className="portfolio-list">
            {portfolio.map((c) => {
              const r = readiness(c);
              const meta = dueMeta(c);
              return (
                <button type="button" key={c.id} className="portfolio-row" onClick={() => navigate(`/clients/${c.id}/overview`)}>
                  <div className="portfolio-client">
                    <span className="mini-avatar" style={{ background: '#eaf3ee', color: '#174a39' }}>{tv(c.name).slice(0, 1)}</span>
                    <span className="portfolio-name">
                      <strong>{tv(c.name)}</strong>
                      <small>{t(`industry.${c.industry}`)}</small>
                    </span>
                  </div>
                  <div className="portfolio-stage"><StageBadge stage={c.stage} /></div>
                  <div className="portfolio-bar">
                    <div className="bar-track"><div className="bar-fill" style={{ width: `${r}%` }} /></div>
                    <span>{fmtPct(r, lang)}</span>
                  </div>
                  <div className={`portfolio-days ${meta.days < 0 || meta.days <= 10 ? 'urgent' : ''}`}>
                    <CalendarDays size={14} />
                    <span>{meta.days < 0 ? t('common.passDue') : meta.days === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(meta.days, lang) })}</span>
                  </div>
                  <ChevronLeft size={16} className="row-chevron rtl-flip" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="card pipeline-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('pipeline.title')}</h2>
              <p className="card-sub">{t('pipeline.sub')}</p>
            </div>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <svg viewBox="0 0 140 140" width="150" height="150" aria-hidden="true">
                <circle cx="70" cy="70" r="54" fill="none" stroke="#efeae0" strokeWidth="15" />
                {donut.map((seg) => (
                  <circle
                    key={seg.stage} cx="70" cy="70" r={seg.r} fill="none" stroke={stageColor[seg.stage]} strokeWidth="15"
                    strokeDasharray={`${seg.len} ${seg.c - seg.len}`} strokeDashoffset={-seg.offset}
                    transform="rotate(-90 70 70)" strokeLinecap="round"
                  />
                ))}
              </svg>
              <div className="donut-center">
                <strong>{fmtNum(total, lang)}</strong>
                <span>{t('pipeline.center')}</span>
              </div>
            </div>
            <div className="donut-legend">
              {pipeline.map((p) => (
                <div key={p.stage} className="legend-row">
                  <span className="legend-dot" style={{ background: stageColor[p.stage] }} />
                  <span className="legend-label">{t(`stage.${p.stage}`)}</span>
                  <strong>{fmtNum(p.count, lang)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card deadlines-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('deadlines.title')}</h2>
              <p className="card-sub">{t('deadlines.sub')}</p>
            </div>
            <CalendarDays size={18} className="head-icon" />
          </div>
          <div className="deadline-list">
            {deadlines.map((c) => {
              const d = daysUntil(c.deadline);
              return (
                <button type="button" key={c.id} className="deadline-row" onClick={() => navigate(`/clients/${c.id}/overview`)}>
                  <span className={`deadline-date ${d <= 10 ? 'urgent' : ''}`}>
                    <strong>{fmtDate(c.deadline, lang)}</strong>
                    <small>{d < 0 ? t('common.passDue') : d === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(d, lang) })}</small>
                  </span>
                  <span className="deadline-info">
                    <strong>{tv(c.name)}</strong>
                    <small>{t(`stage.${c.stage}`)} · {t(`industry.${c.industry}`)}</small>
                  </span>
                  <Ring value={readiness(c)} size={48} stroke={5} showPct />
                </button>
              );
            })}
          </div>
        </div>

        <div className="card attention-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('attention.title')}</h2>
              <p className="card-sub">{t('attention.sub')}</p>
            </div>
            <AlertTriangle size={18} className="head-icon" />
          </div>
          {attention.length === 0 ? (
            <p className="muted-card-text">{t('attention.empty')}</p>
          ) : (
            <div className="attention-list">
              {attention.map(({ c, a }) => {
                const over = isActionOverdue(a);
                const days = daysUntil(a.due);
                return (
                  <button type="button" key={a.id} className="attention-row" onClick={() => navigate(`/clients/${c.id}/actions`)}>
                    <span className={`attention-mark ${over ? 'over' : ''}`}><AlertTriangle size={14} /></span>
                    <span className="attention-main">
                      <strong>{tv(a.title)}</strong>
                      <small>{tv(c.name)}</small>
                    </span>
                    <span className={`attention-due ${over ? 'over' : ''}`}>
                      {!a.due ? t('act.noDue') : over ? t('common.overdueDays', { n: fmtNum(Math.abs(days), lang) }) : days === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(days, lang) })}
                    </span>
                    <span className="attention-progress">{fmtPct(actionProgressValue(a), lang)}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="card activity-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('activity.title')}</h2>
              <p className="card-sub">{t('activity.sub')}</p>
            </div>
          </div>
          {activity.length === 0 ? (
            <p className="muted-card-text">{t('activity.empty')}</p>
          ) : (
            <div className="activity-list">
              {activity.map((ev) => {
                const text = activityText(ev, state, lang, t);
                return (
                  <button
                    type="button" key={ev.id} className="activity-row"
                    onClick={() => ev.clientId && navigate(`/clients/${ev.clientId}/overview`)}
                  >
                    <span className="activity-dot" />
                    <span className="activity-main">
                      <span>{text}</span>
                      <small>{timeAgo(ev.at, lang, t)}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <ClientFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={(id) => navigate(`/clients/${id}/overview`)} />
    </div>
  );
}
