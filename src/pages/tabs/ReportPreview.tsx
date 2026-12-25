import { useEffect } from 'react';
import { Download, Printer, X } from 'lucide-react';
import type { Client, ReportType } from '../../types';
import { useApp } from '../../context';
import { frameworkById, pillarColor } from '../../data/content';
import {
  actionProgressValue, daysUntil, frameworkStats, gapCounts, gapCoverage, isActionOverdue, isMaterial, materialityKind,
  openActions, readiness, readinessBreakdown, dataProgress,
} from '../../lib/esg';
import { fmtDate, fmtDateLong, fmtNum, fmtPct, fmtValue } from '../../lib/format';
import { MaterialityChart } from './MaterialityTab';
import { DataStatusBadge, MaterialityBadge, PillarBadge, ProgressBar, TopicStatusBadge } from '../../components/ui';

function downloadJson(client: Client) {
  const blob = new Blob([JSON.stringify(client, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(client.name.en || client.id).replace(/[^a-zA-Z0-9-_]+/g, '-').toLowerCase()}-madar.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ReportPreview({
  open, client, type, generatedAt, onClose,
}: {
  open: boolean; client: Client; type: ReportType; generatedAt?: string; onClose: () => void;
}) {
  const { state, lang, t, tv } = useApp();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;

  const r = readiness(client);
  const breakdown = readinessBreakdown(client);
  const threshold = state.threshold;
  const topics = client.topics;
  const material = topics.filter((tp) => isMaterial(tp, threshold));
  const reportTopics = material.length ? material : topics;
  const coverage = gapCoverage(client);
  const counts = gapCounts(client);
  const dataPct = dataProgress(client);
  const validatedData = client.dataRequests.filter((d) => d.status === 'validated').length;
  const openActs = openActions(client);
  const lead = state.team.find((m) => m.id === client.leadId);
  const now = generatedAt ?? new Date().toISOString();
  const shownAt = fmtDateLong(now, lang);

  const show = (section: 'readiness' | 'materiality' | 'gap' | 'data' | 'actions') => {
    if (type === 'full' || type === 'sustainability') return true;
    return type === section;
  };

  const summaryText = t('rep.summaryText', {
    r: fmtNum(Math.round(r), lang),
    m: fmtNum(material.length, lang),
    d: fmtNum(Math.round(dataPct), lang),
    a: fmtNum(client.actions.length, lang),
    o: fmtNum(openActs.length, lang),
  });

  const nextSteps: { title: string; desc: string }[] = [];
  const drafts = topics.filter((tp) => tp.status !== 'validated').length;
  if (drafts > 0) nextSteps.push({ title: t('next.validated.title'), desc: t('next.validated.desc', { n: fmtNum(drafts, lang) }) });
  if (counts.missing > 0) nextSteps.push({ title: t('next.gaps.title'), desc: t('next.gaps.desc', { p: fmtNum(Math.round(coverage), lang), n: fmtNum(counts.missing, lang) }) });
  const pendingData = client.dataRequests.filter((d) => d.status !== 'validated').length;
  if (pendingData > 0) nextSteps.push({ title: t('next.data.title'), desc: t('next.data.desc', { n: fmtNum(pendingData, lang) }) });
  if (openActs.length > 0 || client.actions.length === 0) nextSteps.push({ title: t('next.actions.title'), desc: t('next.actions.desc', { n: fmtNum(openActs.length, lang) }) });
  if (nextSteps.length === 0) nextSteps.push({ title: t('next.done.title'), desc: t('next.done.desc') });

  return (
    <div className="report-overlay">
      <div className="report-toolbar no-print">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}><X size={16} />{t('common.close')}</button>
        <div className="report-toolbar-title">{t('rep.preview')} · {t(`rep.type.${type}`)}</div>
        <div className="report-toolbar-actions">
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadJson(client)}><Download size={15} />{t('rep.downloadJson')}</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => window.print()}><Printer size={15} />{t('rep.print')}</button>
        </div>
      </div>

      <article className="report-paper" dir={lang === 'fa' ? 'rtl' : 'ltr'}>
        <header className="rp-header">
          <div className="rp-brand">
            <span className="rp-logo">
              <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="#0f3a2e" />
                <ellipse cx="24" cy="24" rx="20" ry="8" fill="none" stroke="#f2c572" strokeWidth="2" transform="rotate(-28 24 24)" />
                <circle cx="37" cy="14" r="3.4" fill="#f2c572" />
                <path d="M24 31c-5-2-7-6-7-11 5 0 9 2 11 6-1 2-2 4-4 5Z" fill="#9fe3c2" />
              </svg>
            </span>
            <div>
              <strong>{tv(state.firmName) || t('app.firmFallback')}</strong>
              <small>{t('app.tagline')}</small>
            </div>
          </div>
          <span className="rp-confidential">{t('rep.confidential')}</span>
        </header>

        <div className="rp-title-block">
          <span className="rp-kicker">{t('rep.type.' + type)}</span>
          <h1>{tv(client.name)}</h1>
          <p>{t('rep.preparedFor')} {tv(client.name)} · {t(`industry.${client.industry}`)}</p>
        </div>

        <div className="rp-meta-row">
          <div><small>{t('rep.generatedAt')}</small><strong>{shownAt}</strong></div>
          <div><small>{t('rep.preparedBy')}</small><strong>{lead ? tv(lead.name) : tv(state.firmName)}</strong></div>
          <div><small>{t('common.deadline')}</small><strong>{fmtDate(client.deadline, lang, true)}</strong></div>
          <div><small>{t('common.stage')}</small><strong>{t(`stage.${client.stage}`)}</strong></div>
          {type === 'sustainability' && (
            <>
              <div><small>{t('rep.sustScope')}</small><strong>{tv(client.reportScope)}</strong></div>
              <div><small>{t('rep.sustFreq')}</small><strong>{t(`rep.freq.${client.reportingFrequency}`)}</strong></div>
              <div><small>{t('rep.sustAssurance')}</small><strong>{t(`rep.assurance.${client.assurance}`)}</strong></div>
              <div><small>{t('rep.sustAccountable')}</small><strong>{tv(client.accountabilityContact)}{client.accountabilityPhone ? ` · ${client.accountabilityPhone}` : ''}</strong></div>
            </>
          )}
        </div>

        <section className="rp-section">
          <h2>{t('rep.execSummary')}</h2>
          <p className="rp-lead">{summaryText}</p>
          <div className="rp-metrics">
            <div><span>{t('rep.metricReadiness')}</span><strong>{fmtPct(r, lang)}</strong></div>
            <div><span>{t('rep.metricMaterial')}</span><strong>{fmtNum(material.length, lang)}</strong></div>
            <div><span>{t('rep.metricCoverage')}</span><strong>{fmtPct(coverage, lang)}</strong></div>
            <div><span>{t('rep.metricData')}</span><strong>{fmtPct(dataPct, lang)}</strong></div>
            <div><span>{t('rep.metricActions')}</span><strong>{fmtNum(openActs.length, lang)}</strong></div>
          </div>
        </section>

        {show('readiness') && (
          <section className="rp-section">
            <h2>{t('rep.readinessSection')}</h2>
            <table className="rp-table">
              <thead><tr><th>{t('rep.dimension')}</th><th>{t('rep.weight')}</th><th>{t('common.progress')}</th><th>{t('common.score')}</th></tr></thead>
              <tbody>
                {breakdown.map((d) => (
                  <tr key={d.key}>
                    <td>{t(d.labelKey)}</td>
                    <td>{fmtPct(d.weight, lang)}</td>
                    <td><div className="rp-bar"><ProgressBar value={d.value} color="var(--brand-600)" height={7} /></div></td>
                    <td><strong>{fmtPct(d.value, lang)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {show('materiality') && (
          <section className="rp-section">
            <h2>{t('rep.materialitySection')} <small className="rp-threshold">{t('mat.threshold')}: {fmtNum(threshold, lang, 1)} / {fmtNum(5, lang)}</small></h2>
            {topics.length === 0 ? <p>{t('rep.emptyMateriality')}</p> : (
              <>
                <div className="rp-chart"><MaterialityChart topics={topics} threshold={threshold} compactMode /></div>
                <table className="rp-table">
                  <thead>
                    <tr><th>{t('rep.scoreTableTopic')}</th><th>{t('rep.scoreTableCategory')}</th><th>{t('rep.scoreTableImpact')}</th><th>{t('rep.scoreTableFinancial')}</th><th>{t('rep.scoreTableResult')}</th></tr>
                  </thead>
                  <tbody>
                    {reportTopics.map((tp) => (
                      <tr key={tp.id}>
                        <td>{tv(tp.name)}</td>
                        <td>{t(`pillar.${tp.category}`)}</td>
                        <td className="num">{fmtNum(tp.impact, lang, 1)}</td>
                        <td className="num">{fmtNum(tp.financial, lang, 1)}</td>
                        <td><MaterialityBadge kind={materialityKind(tp, threshold)} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </section>
        )}

        {show('gap') && (
          <section className="rp-section">
            <h2>{t('rep.gapSection')}</h2>
            <table className="rp-table">
              <thead><tr><th>{t('rep.framework')}</th><th>{t('gap.coverage')}</th><th>{t('rep.readyReq')}</th><th>{t('rep.partialReq')}</th><th>{t('rep.missingReq')}</th></tr></thead>
              <tbody>
                {client.frameworks.map((fwId) => {
                  const def = frameworkById(fwId);
                  const s = frameworkStats(client, fwId);
                  if (!def) return null;
                  return (
                    <tr key={fwId}>
                      <td><strong>{tv(def.name)}</strong></td>
                      <td><div className="rp-cov"><div className="rp-bar"><ProgressBar value={s.coverage} color={def.color} height={7} /></div><span>{fmtPct(s.coverage, lang)}</span></div></td>
                      <td className="num">{fmtNum(s.ready, lang)}</td>
                      <td className="num">{fmtNum(s.partial, lang)}</td>
                      <td className="num">{fmtNum(s.missing, lang)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {client.frameworks.map((fwId) => {
              const def = frameworkById(fwId);
              if (!def) return null;
              const pending = def.requirements.filter((req) => (client.gap[fwId]?.[req.id] ?? 0) < 2);
              if (!pending.length) return null;
              return (
                <div key={fwId} className="rp-pending">
                  <h3><span style={{ background: def.color }} />{def.short} — {t('rep.openReq')}</h3>
                  <ul>
                    {pending.map((req) => {
                      const st = client.gap[fwId]?.[req.id] ?? 0;
                      return <li key={req.id}><span>{tv(req.title)}</span><em className={`gap-${st}`}>{t(`gapStatus.${st}`)}</em></li>;
                    })}
                  </ul>
                </div>
              );
            })}
          </section>
        )}

        {show('data') && (
          <section className="rp-section">
            <h2>{t('rep.dataSection')}</h2>
            <div className="rp-data-summary">
              <div><span>{t('data.completeness')}</span><strong>{fmtPct(dataPct, lang)}</strong></div>
              <div><span>{t('data.validated')}</span><strong>{fmtNum(validatedData, lang)} / {fmtNum(client.dataRequests.length, lang)}</strong></div>
              <div><span>{t('data.evidence')}</span><strong>{fmtPct(client.dataRequests.length ? (client.dataRequests.filter((d) => d.evidence).length / client.dataRequests.length) * 100 : 0, lang)}</strong></div>
            </div>
            <table className="rp-table">
              <thead><tr><th>{t('data.colRequest')}</th><th>{t('data.colOwner')}</th><th>{t('data.colValue')}</th><th>{t('common.evidence')}</th><th>{t('common.status')}</th></tr></thead>
              <tbody>
                {client.dataRequests.map((d) => {
                  const owner = state.team.find((m) => m.id === d.ownerId);
                  return (
                    <tr key={d.id}>
                      <td>{tv(d.title)}</td>
                      <td>{owner ? tv(owner.name) : '—'}</td>
                      <td className="num">{fmtValue(d.value, d.unit, lang)}</td>
                      <td>{d.evidence ? t('data.evidenceYes') : t('data.evidenceNo')}</td>
                      <td><DataStatusBadge status={d.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {show('actions') && (
          <section className="rp-section">
            <h2>{t('rep.actionsSection')}</h2>
            {client.actions.length === 0 ? <p>{t('rep.noActions')}</p> : (
              <table className="rp-table">
                <thead><tr><th>{t('rep.actionCol')}</th><th>{t('rep.ownerCol')}</th><th>{t('rep.dueCol')}</th><th>{t('rep.progressCol')}</th><th>{t('rep.statusCol')}</th></tr></thead>
                <tbody>
                  {client.actions.map((a) => {
                    const owner = state.team.find((m) => m.id === a.ownerId);
                    const over = isActionOverdue(a);
                    const days = daysUntil(a.due);
                    return (
                      <tr key={a.id}>
                        <td><strong>{tv(a.title)}</strong><div className="rp-sub">{t(`pillar.${a.category}`)}</div></td>
                        <td>{owner ? tv(owner.name) : '—'}</td>
                        <td>{a.due ? fmtDate(a.due, lang) : t('act.noDue')}{over && <div className="rp-over">{t('common.overdueDays', { n: fmtNum(Math.abs(days), lang) })}</div>}</td>
                        <td><div className="rp-cov"><div className="rp-bar"><ProgressBar value={actionProgressValue(a)} height={7} color={a.status === 'done' ? '#1f8a62' : '#3b6fa8'} /></div><span>{fmtPct(actionProgressValue(a), lang)}</span></div></td>
                        <td>{t(`actionStatus.${a.status}`)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </section>
        )}

        {(type === 'full' || type === 'readiness') && (
          <section className="rp-section">
            <h2>{t('rep.nextPriorities')}</h2>
            <ol className="rp-priorities">
              {nextSteps.slice(0, 4).map((s, i) => (
                <li key={i}><strong>{s.title}</strong><span>{s.desc}</span></li>
              ))}
            </ol>
          </section>
        )}

        <footer className="rp-footer">
          <p>{t('rep.footer')}</p>
          <p>{t('rep.disclaimer')}</p>
        </footer>
      </article>
    </div>
  );
}
