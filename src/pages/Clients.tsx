import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, Plus, Search, UsersRound } from 'lucide-react';
import { useApp } from '../context';
import type { Stage } from '../types';
import { STAGES, frameworkById } from '../data/content';
import { daysUntil, isActionOverdue, isMaterial, openActions, readiness, dataProgress, dueMeta } from '../lib/esg';
import { fmtNum, fmtPct } from '../lib/format';
import { EmptyState, ForwardArrow, Ring, StageBadge, industryIcons, industryTone } from '../components/ui';
import ClientFormModal from '../components/ClientFormModal';

export default function Clients() {
  const { state, lang, t, tv } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState<'all' | Stage>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.clients.filter((c) => {
      if (stage !== 'all' && c.stage !== stage) return false;
      if (!q) return true;
      return `${c.name.fa} ${c.name.en} ${tv(c.name)} ${t(`industry.${c.industry}`)}`.toLowerCase().includes(q);
    });
  }, [state.clients, search, stage, lang, t, tv]);

  const reset = () => { setSearch(''); setStage('all'); };

  return (
    <div className="page-enter">
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('clients.eyebrow')}</span>
          <h1>{t('clients.title')}</h1>
          <p>{t('clients.subtitle')}</p>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}><Plus size={17} />{t('clients.new')}</button>
        </div>
      </div>

      <div className="list-toolbar card">
        <div className="search-box">
          <Search size={17} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('clients.search')} aria-label={t('common.search')} />
        </div>
        <div className="stage-filter">
          <button type="button" className={`filter-pill ${stage === 'all' ? 'active' : ''}`} onClick={() => setStage('all')}>{t('clients.allStages')}</button>
          {STAGES.map((s) => (
            <button type="button" key={s} className={`filter-pill ${stage === s ? 'active' : ''}`} onClick={() => setStage(s)}>{t(`stage.${s}`)}</button>
          ))}
        </div>
        <span className="toolbar-count">{t('clients.count', { n: fmtNum(filtered.length, lang) })}</span>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={UsersRound}
            title={t('clients.empty')}
            action={<button type="button" className="btn btn-secondary btn-sm" onClick={reset}>{t('common.resetFilters')}</button>}
          />
        </div>
      ) : (
        <div className="client-grid">
          {filtered.map((c) => {
            const Icon = industryIcons[c.industry];
            const color = industryTone[c.industry];
            const r = readiness(c);
            const d = daysUntil(c.deadline);
            const lead = state.team.find((m) => m.id === c.leadId);
            const matCount = c.topics.filter((tp) => isMaterial(tp, state.threshold)).length;
            const open = openActions(c).length;
            const overdue = c.actions.filter(isActionOverdue).length;
            const meta = dueMeta(c);
            return (
              <article key={c.id} className="card client-card">
                <div className="client-card-top">
                  <span className="industry-icon" style={{ background: `${color}16`, color }}><Icon size={21} /></span>
                  <div className="client-card-name">
                    <h3>{tv(c.name)}</h3>
                    <small>{t(`industry.${c.industry}`)}</small>
                  </div>
                  <Ring value={r} size={54} stroke={5} showPct />
                </div>
                <div className="client-card-tags">
                  <StageBadge stage={c.stage} />
                  {c.frameworks.map((fwId) => {
                    const f = frameworkById(fwId);
                    return f ? <span key={fwId} className="fw-dot-tag"><i style={{ background: f.color }} />{f.short}</span> : null;
                  })}
                </div>
                <div className="client-card-stats">
                  <div>
                    <strong>{fmtNum(matCount, lang)}</strong>
                    <span>{t('clients.materialTopics', { n: '' }).replace(/\s*[۰-۹0-9]*\s*/, '')}</span>
                  </div>
                  <div>
                    <strong className={overdue ? 'text-red' : ''}>{fmtNum(open, lang)}{overdue > 0 && <em> · {fmtNum(overdue, lang)}</em>}</strong>
                    <span>{t('clients.openActions', { n: '' }).replace(/\s*[۰-۹0-9]*\s*/, '')}</span>
                  </div>
                  <div>
                    <strong>{fmtPct(dataProgress(c), lang)}</strong>
                    <span>{lang === 'fa' ? 'کامل بودن داده' : 'Data complete'}</span>
                  </div>
                </div>
                <div className="client-card-foot">
                  <div className="client-card-meta">
                    <span className={d <= 10 ? 'urgent' : ''}><CalendarDays size={14} />{d < 0 ? t('common.passDue') : d === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(d, lang) })}</span>
                    <span className="client-lead">{lang === 'fa' ? 'مدیر:' : 'Lead:'} {lead ? tv(lead.name) : '—'}</span>
                  </div>
                  <Link to={`/clients/${c.id}/overview`} className="btn btn-secondary btn-sm card-enter">
                    {t('clients.enter')} <ForwardArrow size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ClientFormModal open={modalOpen} onClose={() => setModalOpen(false)} onSaved={(id) => navigate(`/clients/${id}/overview`)} />
    </div>
  );
}
