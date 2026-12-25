import { Link } from 'react-router-dom';
import {
  AlertTriangle, ArrowUpLeft, CalendarDays, CheckCircle2, ChevronLeft, Clock3, Mail, Sparkles, UserRound, Users,
} from 'lucide-react';
import type { Client } from '../../types';
import { useApp } from '../../context';
import { frameworkById } from '../../data/content';
import {
  actionProgressValue, actionsProgress, activityText, dataProgress, daysUntil, gapCoverage, gapCounts, isActionOverdue,
  materialityProgress, openActions, readiness, readinessBreakdown,
} from '../../lib/esg';
import { fmtDate, fmtNum, fmtPct, timeAgo } from '../../lib/format';
import { Avatar, ForwardArrow, ProgressBar, Ring } from '../../components/ui';

export default function OverviewTab({ client, onEditClient }: { client: Client; onEditClient: () => void }) {
  const { state, lang, t, tv } = useApp();
  const r = readiness(client);
  const breakdown = readinessBreakdown(client);
  const lead = state.team.find((m) => m.id === client.leadId);

  const drafts = client.topics.filter((tp) => tp.status !== 'validated').length;
  const gaps = gapCounts(client);
  const cov = gapCoverage(client);
  const pendingData = client.dataRequests.filter((d) => d.status !== 'validated').length;
  const open = openActions(client);
  const overdue = open.filter(isActionOverdue).length;

  type Step = { id: string; tab: string; tone: 'high' | 'medium' | 'good'; title: string; desc: string };
  const steps: Step[] = [];
  if (drafts > 0) steps.push({ id: 'val', tab: 'materiality', tone: 'high', title: t('next.validated.title'), desc: t('next.validated.desc', { n: fmtNum(drafts, lang) }) });
  if (gaps.missing > 0) steps.push({ id: 'gap', tab: 'gaps', tone: cov < 50 ? 'high' : 'medium', title: t('next.gaps.title'), desc: t('next.gaps.desc', { p: fmtNum(Math.round(cov), lang), n: fmtNum(gaps.missing, lang) }) });
  if (pendingData > 0) steps.push({ id: 'data', tab: 'data', tone: 'high', title: t('next.data.title'), desc: t('next.data.desc', { n: fmtNum(pendingData, lang) }) });
  if (open.length > 0 || client.actions.length === 0) steps.push({ id: 'act', tab: 'actions', tone: 'medium', title: t('next.actions.title'), desc: t('next.actions.desc', { n: fmtNum(open.length, lang) }) });
  if (client.reports.length === 0) steps.push({ id: 'rep', tab: 'reports', tone: r > 55 ? 'medium' : 'high', title: t('next.reports.title'), desc: t('next.reports.desc') });
  if (steps.length === 0) steps.push({ id: 'done', tab: 'reports', tone: 'good', title: t('next.done.title'), desc: t('next.done.desc') });
  const topSteps = steps.slice(0, 4);

  const upcoming = [...open].sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999')).slice(0, 4);
  const activity = state.activity.filter((a) => a.clientId === client.id).slice(0, 5);
  const memberIds = Array.from(new Set([client.leadId, ...client.dataRequests.map((d) => d.ownerId), ...client.actions.map((a) => a.ownerId)]));
  const members = memberIds.map((id) => state.team.find((m) => m.id === id)).filter(Boolean);

  return (
    <div className="overview-grid">
      <div className="ov-main">
        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.readinessTitle')}</h2>
              <p className="card-sub">{t('ov.readinessSub')}</p>
            </div>
            <button type="button" className="text-link" onClick={onEditClient}>
              {t('workspace.edit')} <ForwardArrow size={14} />
            </button>
          </div>
          <div className="readiness-summary">
            <div className="readiness-ring-wrap">
              <Ring value={r} size={138} stroke={12} />
              <span className="readiness-caption">{t('readiness.title')}</span>
            </div>
            <div className="readiness-dims">
              {breakdown.map((d) => (
                <div key={d.key} className="dim-row">
                  <div className="dim-head">
                    <span>{t(d.labelKey)}</span>
                    <small>{lang === 'fa' ? `وزن ${fmtNum(d.weight, lang)}٪` : `Weight ${d.weight}%`}</small>
                    <strong>{fmtPct(d.value, lang)}</strong>
                  </div>
                  <ProgressBar value={d.value} color={
                    d.key === 'mat' ? '#c9943e' : d.key === 'gap' ? '#6b5aa6' : d.key === 'data' ? '#3b6fa8' : '#1f8a62'
                  } />
                </div>
              ))}
            </div>
          </div>
          <p className="readiness-note"><Sparkles size={14} /> {t('ov.readinessNote')}</p>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.nextTitle')}</h2>
              <p className="card-sub">{t('ov.nextSub')}</p>
            </div>
          </div>
          <div className="next-list">
            {topSteps.map((s, i) => (
              <div key={s.id} className={`next-row tone-${s.tone}`}>
                <span className="next-num">{s.tone === 'good' ? <CheckCircle2 size={18} /> : fmtNum(i + 1, lang)}</span>
                <div className="next-text">
                  <strong>{s.title}</strong>
                  <p>{s.desc}</p>
                </div>
                <Link to={`/clients/${client.id}/${s.tab}`} className="btn btn-secondary btn-sm">
                  {t('ov.go')} <ForwardArrow size={14} />
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.actionsTitle')}</h2>
              <p className="card-sub">{t('ov.actionsSub')}</p>
            </div>
            <Link to={`/clients/${client.id}/actions`} className="text-link">{t('tab.actions')} <ForwardArrow size={14} /></Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="muted-card-text">{t('ov.actionsEmpty')}</p>
          ) : (
            <div className="ov-action-list">
              {upcoming.map((a) => {
                const over = isActionOverdue(a);
                const days = daysUntil(a.due);
                const owner = state.team.find((m) => m.id === a.ownerId);
                return (
                  <Link key={a.id} to={`/clients/${client.id}/actions`} className="ov-action-row">
                    <span className={`ov-action-mark ${over ? 'over' : ''}`}><Clock3 size={15} /></span>
                    <span className="ov-action-main">
                      <strong>{tv(a.title)}</strong>
                      <small>{t(`pillar.${a.category}`)} · {owner ? tv(owner.name) : '—'}</small>
                    </span>
                    <span className="ov-action-progress">
                      <ProgressBar value={actionProgressValue(a)} height={6} />
                      <small>{fmtPct(actionProgressValue(a), lang)}</small>
                    </span>
                    <span className={`ov-action-due ${over ? 'over' : ''}`}>
                      {over ? t('common.overdueDays', { n: fmtNum(Math.abs(days), lang) }) : days === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(days, lang) })}
                    </span>
                    <ChevronLeft size={15} className="row-chevron rtl-flip" />
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <aside className="ov-side">
        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.aboutTitle')}</h2>
              <p className="card-sub">{t('ov.aboutSub')}</p>
            </div>
          </div>
          {tv(client.description) && <p className="about-desc">{tv(client.description)}</p>}
          <dl className="about-list">
            <div><dt><UserRound size={15} />{t('common.contact')}</dt><dd>{tv(client.contactName) || '—'}</dd></div>
            <div><dt><Mail size={15} />{t('common.email')}</dt><dd className="ltr-text">{client.contactEmail || '—'}</dd></div>
            <div><dt><CalendarDays size={15} />{t('common.deadline')}</dt><dd>{fmtDate(client.deadline, lang, true)}</dd></div>
            <div><dt><CalendarDays size={15} />{t('ov.started')}</dt><dd>{fmtDate(client.createdAt, lang, true)}</dd></div>
            <div><dt><Users size={15} />{t('common.lead')}</dt><dd>{lead ? tv(lead.name) : '—'}</dd></div>
          </dl>
          <div className="about-fws">
            <span className="about-sub-label">{t('ov.frameworks')}</span>
            <div className="fw-tags">
              {client.frameworks.map((fwId) => {
                const f = frameworkById(fwId);
                return f ? (
                  <span key={fwId} className="fw-tag" style={{ borderColor: `${f.color}44`, background: `${f.color}10` }}>
                    <i style={{ background: f.color }} />{f.short}
                  </span>
                ) : null;
              })}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.reportSettingsTitle')}</h2>
              <p className="card-sub">{t('ov.reportSettingsSub')}</p>
            </div>
            <button type="button" className="text-link" onClick={onEditClient}>{t('workspace.edit')} <ForwardArrow size={14} /></button>
          </div>
          <div className="report-settings-list">
            <div className="rs-row"><small>{t('rep.sustScope')}</small><strong>{tv(client.reportScope)}</strong></div>
            <div className="rs-row"><small>{t('rep.sustFreq')}</small><strong>{t(`rep.freq.${client.reportingFrequency}`)}</strong></div>
            <div className="rs-row"><small>{t('rep.sustAssurance')}</small><strong>{t(`rep.assurance.${client.assurance}`)}</strong></div>
            <div className="rs-row"><small>{t('rep.sustAccountable')}</small><strong>{tv(client.accountabilityContact)}{client.accountabilityPhone ? ` · ${client.accountabilityPhone}` : ''}</strong></div>
            <div className="rs-row"><small>{t('form.labelStatus')}</small><strong>{t(`form.label${client.labelStatus === 'none' ? 'None' : client.labelStatus === 'applied' ? 'Applied' : 'Awarded'}`)}{client.labelYear ? ` · ${fmtNum(client.labelYear, lang)}` : ''}</strong></div>
            <div className="rs-row"><small>{t('form.awardStatus')}</small><strong>{t(`form.award${client.awardStatus === 'none' ? 'None' : client.awardStatus === 'nominated' ? 'Nominated' : 'Won'}`)}</strong></div>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.team')}</h2>
              <p className="card-sub">{t('ov.readinessSub').replace(/.*/, t('common.team'))}</p>
            </div>
          </div>
          <div className="team-list">
            {members.map((m) => m && (
              <div key={m.id} className="team-row">
                <Avatar member={m} size={36} />
                <div>
                  <strong>{tv(m.name)} {m.id === client.leadId && <span className="lead-tag">{t('common.lead')}</span>}</strong>
                  <small>{tv(m.role)}</small>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('ov.activityTitle')}</h2>
            </div>
          </div>
          {activity.length === 0 ? (
            <p className="muted-card-text">{t('ov.activityEmpty')}</p>
          ) : (
            <div className="activity-list">
              {activity.map((ev) => (
                <div key={ev.id} className="activity-row static">
                  <span className="activity-dot" />
                  <span className="activity-main">
                    <span>{activityText(ev, state, lang, t)}</span>
                    <small>{timeAgo(ev.at, lang, t)}</small>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </aside>
    </div>
  );
}
