import { useEffect, useState } from 'react';
import { ChevronDown, ListChecks, Settings2 } from 'lucide-react';
import type { Client, FrameworkId, GapStatus } from '../../types';
import { useApp } from '../../context';
import { frameworkById } from '../../data/content';
import { frameworkStats, gapCounts, gapCoverage } from '../../lib/esg';
import { fmtNum, fmtPct } from '../../lib/format';
import { EmptyState, ProgressBar } from '../../components/ui';

export default function GapTab({ client, onEditClient }: { client: Client; onEditClient: () => void }) {
  const { lang, t, tv, updateClient } = useApp();
  const [expanded, setExpanded] = useState<FrameworkId[]>(client.frameworks.slice(0, 1));

  useEffect(() => {
    setExpanded((prev) => prev.filter((id) => client.frameworks.includes(id)));
  }, [client.frameworks]);

  const coverage = gapCoverage(client);
  const counts = gapCounts(client);
  const totalReqs = client.frameworks.reduce((a, fw) => a + (frameworkById(fw)?.requirements.length ?? 0), 0);

  const toggle = (id: FrameworkId) => setExpanded((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const setStatus = (fw: FrameworkId, reqId: string, status: GapStatus) => {
    updateClient(client.id, (c) => ({
      ...c,
      gap: { ...c.gap, [fw]: { ...c.gap[fw], [reqId]: status } },
    }), { type: 'gap_updated', value: fw });
  };

  if (client.frameworks.length === 0) {
    return (
      <div className="tab-enter">
        <div className="section-head">
          <div><h2 className="section-title">{t('gap.title')}</h2><p className="section-sub">{t('gap.sub')}</p></div>
        </div>
        <div className="card">
          <EmptyState icon={ListChecks} title={t('gap.empty')} action={<button type="button" className="btn btn-primary btn-sm" onClick={onEditClient}><Settings2 size={15} />{t('gap.emptyCta')}</button>} />
        </div>
      </div>
    );
  }

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('gap.title')}</h2>
          <p className="section-sub">{t('gap.sub')}</p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onEditClient}><Settings2 size={16} />{t('gap.manage')}</button>
      </div>

      <div className="stat-grid four">
        <div className="card stat-card"><span className="stat-icon tone-purple"><span className="stat-dot" /></span><div><strong>{fmtPct(coverage, lang)}</strong><small>{t('gap.overall')}</small></div><em>{fmtNum(totalReqs, lang)} {lang === 'fa' ? 'الزام' : 'req.'}</em></div>
        <div className="card stat-card"><span className="stat-icon tone-red"><span className="stat-dot" /></span><div><strong>{fmtNum(counts.missing, lang)}</strong><small>{t('gap.critical')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-gold"><span className="stat-dot" /></span><div><strong>{fmtNum(counts.partial, lang)}</strong><small>{t('gap.partial')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-green"><span className="stat-dot" /></span><div><strong>{fmtNum(counts.ready, lang)}</strong><small>{t('gap.ready')}</small></div></div>
      </div>

      <p className="inline-hint">{t('gap.statusHint')}</p>

      <div className="fw-list">
        {client.frameworks.map((fwId) => {
          const def = frameworkById(fwId);
          if (!def) return null;
          const stats = frameworkStats(client, fwId);
          const open = expanded.includes(fwId);
          return (
            <section key={fwId} className={`card fw-card ${open ? 'open' : ''}`}>
              <button type="button" className="fw-card-head" onClick={() => toggle(fwId)} aria-expanded={open}>
                <span className="fw-logo" style={{ background: `${def.color}14`, color: def.color }}>{def.short}</span>
                <span className="fw-head-main">
                  <strong>{tv(def.name)}</strong>
                  <small>{tv(def.desc)}</small>
                </span>
                <span className="fw-head-stats">
                  <span className="fw-cov"><strong>{fmtPct(stats.coverage, lang)}</strong><small>{t('gap.coverage')}</small></span>
                  <span className="fw-mini-bar"><ProgressBar value={stats.coverage} color={def.color} height={7} /></span>
                  <span className="fw-counts">
                    <em className="ok">{fmtNum(stats.ready, lang)} {t('gap.readyShort')}</em>
                    <em className="mid">{fmtNum(stats.partial, lang)} {t('gap.partialShort')}</em>
                    <em className="off">{fmtNum(stats.missing, lang)} {t('gap.criticalShort')}</em>
                  </span>
                </span>
                <ChevronDown size={19} className={`fw-chevron ${open ? 'open' : ''}`} />
              </button>

              {open && (
                <div className="fw-body">
                  <div className="fw-table-head">
                    <span>{t('gap.requirementCol')}</span>
                    <span>{t('gap.statusCol')}</span>
                  </div>
                  {def.requirements.map((req) => {
                    const current = (client.gap[fwId]?.[req.id] ?? 0) as GapStatus;
                    return (
                      <div key={req.id} className="req-row">
                        <div className="req-text">
                          <strong>{tv(req.title)}</strong>
                          <small>{tv(req.hint)}</small>
                        </div>
                        <div className="req-status" role="group" aria-label={tv(req.title)}>
                          {([0, 1, 2] as GapStatus[]).map((s) => (
                            <button
                              type="button" key={s}
                              className={`status-opt opt-${s} ${current === s ? 'active' : ''}`}
                              onClick={() => setStatus(fwId, req.id, s)}
                            >
                              {t(`gapStatus.${s}`)}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
