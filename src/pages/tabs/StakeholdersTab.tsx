import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import type { Client, EngagementRecord, Stakeholder, StakeholderStatus } from '../../types';
import { useApp } from '../../context';
import { stakeholderGroups } from '../../data/content';
import { highPriorityStakeholders, makeId, normalizeBi, stakeholderCoverage } from '../../lib/esg';
import { fmtNum, fmtPct } from '../../lib/format';
import { Dots, EmptyState, Field, Modal, StakeholderStatusBadge } from '../../components/ui';

function StakeholderMatrix({ items, onSelect }: { items: Stakeholder[]; onSelect: (id: string) => void }) {
  const { lang, t } = useApp();
  const W = 560;
  const H = 400;
  const left = 58, right = 22, top = 24, bottom = 54;
  const pw = W - left - right;
  const ph = H - top - bottom;
  const xS = (v: number) => left + ((Math.min(5, Math.max(1, v)) - 1) / 4) * pw;
  const yS = (v: number) => top + (1 - (Math.min(5, Math.max(1, v)) - 1) / 4) * ph;
  const xT = xS(3.5);
  const yT = yS(3.5);
  const colors: Record<StakeholderStatus, string> = { todo: '#8a97a0', planned: '#c9943e', engaged: '#1f8a62' };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mat-chart stakeholder-chart" role="img" aria-label={t('st.matrixTitle')}>
      <rect x={left} y={top} width={pw} height={ph} rx="12" fill="#fbfaf6" />
      <rect x={xT} y={top} width={left + pw - xT} height={yT - top} fill="rgba(31,138,98,.08)" />
      <rect x={left} y={top} width={xT - left} height={yT - top} fill="rgba(201,148,62,.08)" />
      <rect x={xT} y={yT} width={left + pw - xT} height={top + ph - yT} fill="rgba(59,111,168,.07)" />
      {[1, 2, 3, 4, 5].map((v) => (
        <g key={v}>
          <line x1={xS(v)} y1={top} x2={xS(v)} y2={top + ph} stroke="#ebe6db" />
          <line x1={left} y1={yS(v)} x2={left + pw} y2={yS(v)} stroke="#ebe6db" />
          <text x={xS(v)} y={top + ph + 20} textAnchor="middle" className="chart-tick">{fmtNum(v, lang)}</text>
          <text x={left - 12} y={yS(v) + 4} textAnchor="end" className="chart-tick">{fmtNum(v, lang)}</text>
        </g>
      ))}
      <line x1={xT} y1={top} x2={xT} y2={top + ph} stroke="#b9b09d" strokeDasharray="5 5" />
      <line x1={left} y1={yT} x2={left + pw} y2={yT} stroke="#b9b09d" strokeDasharray="5 5" />
      <text x={left + pw - 9} y={top + 18} textAnchor="end" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.quadManage')}</text>
      <text x={left + 9} y={top + 18} textAnchor="start" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.quadSatisfy')}</text>
      <text x={left + pw - 9} y={top + ph - 9} textAnchor="end" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.quadInform')}</text>
      <text x={left + 9} y={top + ph - 9} textAnchor="start" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.quadMonitor')}</text>
      <text x={left + pw / 2} y={H - 10} textAnchor="middle" className="chart-axis-title" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.matrixX')}</text>
      <text x={16} y={top + ph / 2} textAnchor="middle" className="chart-axis-title" transform={`rotate(-90 16 ${top + ph / 2})`} direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('st.matrixY')}</text>
      {items.map((s, i) => (
        <g key={s.id} style={{ cursor: 'pointer' }} onClick={() => onSelect(s.id)}>
          <title>{`${s.name[lang]} — ${t('st.colInfluence')}: ${s.influence} · ${t('st.colInterest')}: ${s.interest}`}</title>
          <circle cx={xS(s.interest)} cy={yS(s.influence)} r="17" fill={colors[s.status]} opacity="0.9" stroke="#fff" strokeWidth="2.5" />
          <text x={xS(s.interest)} y={yS(s.influence) + 4} textAnchor="middle" className="chart-point-num" fill="#fff">{fmtNum(i + 1, lang)}</text>
        </g>
      ))}
      <rect x={left} y={top} width={pw} height={ph} rx="12" fill="none" stroke="#ded8ca" />
    </svg>
  );
}

function StakeholderModal({
  open, clientId, client, item, onClose,
}: {
  open: boolean; clientId: string; client: Client; item?: Stakeholder; onClose: () => void;
}) {
  const { lang, t, tv, updateClient, toast } = useApp();
  const [groupIdx, setGroupIdx] = useState(0);
  const [nameFa, setNameFa] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [influence, setInfluence] = useState(3);
  const [interest, setInterest] = useState(3);
  const [channel, setChannel] = useState('');
  const [status, setStatus] = useState<StakeholderStatus>('planned');
  const [engagements, setEngagements] = useState<EngagementRecord[]>([]);
  const [engDate, setEngDate] = useState('');
  const [engMethod, setEngMethod] = useState('');
  const [engSummary, setEngSummary] = useState('');
  const [engNext, setEngNext] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (item) {
      const gi = stakeholderGroups.findIndex((g) => g.name.fa === item.group.fa && g.name.en === item.group.en);
      setGroupIdx(gi >= 0 ? gi : 0);
      setNameFa(item.name.fa);
      setNameEn(item.name.en);
      setInfluence(item.influence);
      setInterest(item.interest);
      setChannel(tv(item.channel));
      setStatus(item.status);
      setEngagements(item.engagements ?? []);
    } else {
      setGroupIdx(1);
      setNameFa(stakeholderGroups[1].name.fa);
      setNameEn(stakeholderGroups[1].name.en);
      setInfluence(3);
      setInterest(3);
      setChannel('');
      setStatus('planned');
      setEngagements([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const onGroup = (idx: number) => {
    setGroupIdx(idx);
    const g = stakeholderGroups[idx];
    setNameFa(g.name.fa);
    setNameEn(g.name.en);
  };

  const addEngagement = () => {
    if (!engSummary.trim() && !engMethod.trim()) return;
    const rec: EngagementRecord = {
      id: makeId('eng'),
      date: engDate || new Date().toISOString().slice(0, 10),
      method: normalizeBi(engMethod.trim(), engMethod.trim()),
      summary: normalizeBi(engSummary.trim(), engSummary.trim()),
      nextStep: normalizeBi(engNext.trim(), engNext.trim()),
    };
    setEngagements((prev) => [rec, ...prev]);
    setEngDate(''); setEngMethod(''); setEngSummary(''); setEngNext('');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = normalizeBi(nameFa, nameEn);
    if (!name.fa) { setError(t('st.nameRequired')); return; }
    if (!channel.trim()) { setError(t('st.channelRequired')); return; }
    const group = stakeholderGroups[groupIdx]?.name ?? normalizeBi(nameFa, nameEn);
    const payload = {
      name, group, influence, interest, status,
      channel: normalizeBi(channel.trim(), channel.trim()),
      engagements,
    };
    if (item) {
      updateClient(clientId, (c) => ({ ...c, stakeholders: c.stakeholders.map((s) => (s.id === item.id ? { ...s, ...payload } : s)) }), { type: 'stakeholder_updated', entityId: item.id });
      toast(t('st.updatedToast'));
    } else {
      const id = makeId('st');
      updateClient(clientId, (c) => ({ ...c, stakeholders: [...c.stakeholders, { id, ...payload }] }), { type: 'stakeholder_added', entityId: id });
      toast(t('st.addedToast'));
    }
    onClose();
  };

  return (
    <Modal
      open={open} onClose={onClose}
      title={item ? t('st.editTitle') : t('st.addTitle')}
      subtitle={t('st.editSub')}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" form="stakeholder-form" className="btn btn-primary">{item ? t('common.save') : t('st.saveAdd')}</button>
        </>
      )}
    >
      <form id="stakeholder-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('st.group')} hint={t('st.defaultsHint')} className="span-2">
            <select className="input" value={groupIdx} onChange={(e) => onGroup(Number(e.target.value))}>
              {stakeholderGroups.map((g, i) => <option key={g.id} value={i}>{tv(g.name)}</option>)}
            </select>
          </Field>
          <Field label={t('st.nameFa')} error={error && !nameFa.trim() && !nameEn.trim() ? error : undefined}>
            <input className="input" dir="rtl" value={nameFa} onChange={(e) => setNameFa(e.target.value)} />
          </Field>
          <Field label={t('st.nameEn')}>
            <input className="input" dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </Field>
          <Field label={t('st.influence')}>
            <div className="slider-row">
              <input type="range" min={1} max={5} step={1} value={influence} onChange={(e) => setInfluence(Number(e.target.value))} />
              <span className="slider-value">{fmtNum(influence, lang)}</span>
            </div>
          </Field>
          <Field label={t('st.interest')}>
            <div className="slider-row">
              <input type="range" min={1} max={5} step={1} value={interest} onChange={(e) => setInterest(Number(e.target.value))} />
              <span className="slider-value">{fmtNum(interest, lang)}</span>
            </div>
          </Field>
          <Field label={t('st.channel')} className="span-2" error={error && !channel.trim() ? error : undefined}>
            <input className="input" value={channel} onChange={(e) => setChannel(e.target.value)} placeholder={t('st.channelPlaceholder')} />
          </Field>
          <div className="field span-2">
            <span className="field-label">{t('st.status')}</span>
            <div className="segmented three">
              {(['todo', 'planned', 'engaged'] as StakeholderStatus[]).map((s) => (
                <button type="button" key={s} className={status === s ? 'active' : ''} onClick={() => setStatus(s)}>
                  {lang === 'fa' ? { todo: 'شروع نشده', planned: 'برنامه تعامل', engaged: 'در حال تعامل' }[s] : { todo: 'Not started', planned: 'Planned', engaged: 'Engaged' }[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="engagement-log" style={{ marginTop: 16 }}>
          <h4 style={{ margin: '0 0 8px' }}>{t('st.engagementLog')}</h4>
          {engagements.length === 0 && <p className="muted-card-text">{t('st.engagementEmpty')}</p>}
          {engagements.map((e) => (
            <div key={e.id} className="engagement-row" style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 8, marginBottom: 6 }}>
              <strong>{e.date}</strong> · {tv(e.method)} — {tv(e.summary)}
              {e.nextStep.fa && <div><small>{t('st.engagementNext')}: {tv(e.nextStep)}</small></div>}
            </div>
          ))}
          <div className="form-grid" style={{ marginTop: 8 }}>
            <Field label={t('st.engagementDate')}><input type="date" className="input" value={engDate} onChange={(e) => setEngDate(e.target.value)} /></Field>
            <Field label={t('st.engagementMethod')}><input className="input" value={engMethod} onChange={(e) => setEngMethod(e.target.value)} /></Field>
            <Field label={t('st.engagementSummary')} className="span-2"><input className="input" value={engSummary} onChange={(e) => setEngSummary(e.target.value)} /></Field>
            <Field label={t('st.engagementNext')} className="span-2"><input className="input" value={engNext} onChange={(e) => setEngNext(e.target.value)} /></Field>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={addEngagement}>{t('st.engagementAdd')}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function StakeholdersTab({ client }: { client: Client }) {
  const { lang, t, tv, updateClient } = useApp();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Stakeholder | null>(null);
  const items = useMemo(
    () => [...client.stakeholders].sort((a, b) => (b.influence + b.interest) - (a.influence + a.interest)),
    [client.stakeholders]
  );
  const engaged = client.stakeholders.filter((s) => s.status === 'engaged').length;
  const coverage = stakeholderCoverage(client);
  const high = highPriorityStakeholders(client);

  const quickStatus = (s: Stakeholder, status: StakeholderStatus) => {
    updateClient(client.id, (c) => ({ ...c, stakeholders: c.stakeholders.map((x) => (x.id === s.id ? { ...x, status } : x)) }), { type: 'stakeholder_status', entityId: s.id, value: status });
  };

  const openEdit = (id: string) => { const s = client.stakeholders.find((x) => x.id === id); if (s) setEditing(s); };

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('st.title')}</h2>
          <p className="section-sub">{t('st.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={17} />{t('st.add')}</button>
      </div>

      <div className="stat-grid four">
        <div className="card stat-card"><span className="stat-icon tone-blue"><span className="stat-dot" /></span><div><strong>{fmtNum(client.stakeholders.length, lang)}</strong><small>{t('st.total')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-green"><span className="stat-dot" /></span><div><strong>{fmtNum(engaged, lang)}</strong><small>{t('st.engaged')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-gold"><span className="stat-dot" /></span><div><strong>{fmtPct(coverage, lang)}</strong><small>{t('st.coverage')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-purple"><span className="stat-dot" /></span><div><strong>{fmtNum(high, lang)}</strong><small>{t('st.high')}</small></div></div>
      </div>

      {client.stakeholders.length === 0 ? (
        <div className="card"><EmptyState icon={Plus} title={t('st.none')} action={<button type="button" className="btn btn-primary btn-sm" onClick={() => setAdding(true)}>{t('st.add')}</button>} /></div>
      ) : (
        <>
          <div className="mat-top-grid">
            <section className="card">
              <div className="card-head">
                <div>
                  <h2 className="card-title">{t('st.matrixTitle')}</h2>
                  <p className="card-sub">{t('st.matrixSub')}</p>
                </div>
                <div className="matrix-legend">
                  {(['todo', 'planned', 'engaged'] as StakeholderStatus[]).map((s) => (
                    <span key={s}><i style={{ background: s === 'todo' ? '#8a97a0' : s === 'planned' ? '#c9943e' : '#1f8a62' }} />{lang === 'fa' ? { todo: 'شروع نشده', planned: 'برنامه تعامل', engaged: 'در تعامل' }[s] : { todo: 'Not started', planned: 'Planned', engaged: 'Engaged' }[s]}</span>
                  ))}
                </div>
              </div>
              <StakeholderMatrix items={client.stakeholders} onSelect={openEdit} />
            </section>

            <section className="card priority-card">
              <div className="card-head">
                <div>
                  <h2 className="card-title">{t('st.tableTitle')}</h2>
                  <p className="card-sub">{t('st.high')} · {t('st.quadManage')}</p>
                </div>
              </div>
              <div className="stakeholder-brief-list">
                {items.filter((s) => s.influence >= 4 && s.interest >= 4).map((s) => {
                  const idx = client.stakeholders.findIndex((x) => x.id === s.id);
                  return (
                    <button type="button" key={s.id} className="priority-row" onClick={() => setEditing(s)}>
                      <span className="priority-num primary">{fmtNum(idx + 1, lang)}</span>
                      <span className="priority-main">
                        <strong>{tv(s.name)}</strong>
                        <small>{tv(s.channel)}</small>
                      </span>
                      <span className="brief-status"><StakeholderStatusBadge status={s.status} /></span>
                    </button>
                  );
                })}
                {items.filter((s) => s.influence >= 4 && s.interest >= 4).length === 0 && <p className="muted-card-text">{t('st.none')}</p>}
              </div>
              <div className="priority-foot">
                <Dots value={5} max={5} />
                <small>{lang === 'fa' ? 'ذی‌نفعان بالای ماتریس، اولویت تعامل مستقیم دارند.' : 'Stakeholders in the top-right need direct engagement.'}</small>
              </div>
            </section>
          </div>

          <section className="card table-card">
            <div className="card-head">
              <div>
                <h2 className="card-title">{t('st.tableTitle')}</h2>
                <p className="card-sub">{t('st.sub')}</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>{t('st.colName')}</th>
                    <th>{t('st.colGroup')}</th>
                    <th>{t('st.colInfluence')}</th>
                    <th>{t('st.colInterest')}</th>
                    <th>{t('st.colChannel')}</th>
                    <th>{t('st.colStatus')}</th>
                    <th>{t('mat.colAction')}</th>
                  </tr>
                </thead>
                <tbody>
                  {client.stakeholders.map((s, i) => (
                    <tr key={s.id}>
                      <td className="num-cell">{fmtNum(i + 1, lang)}</td>
                      <td><strong className="cell-title">{tv(s.name)}</strong></td>
                      <td className="muted-cell">{tv(s.group)}</td>
                      <td><Dots value={s.influence} /></td>
                      <td><Dots value={s.interest} color="#3b6fa8" /></td>
                      <td className="max-cell"><span className="channel-text">{tv(s.channel)}</span></td>
                      <td>
                        <select
                          className="input input-sm table-select"
                          value={s.status}
                          aria-label={t('st.colStatus')}
                          onChange={(e) => quickStatus(s, e.target.value as StakeholderStatus)}
                        >
                          <option value="todo">{lang === 'fa' ? 'شروع نشده' : 'Not started'}</option>
                          <option value="planned">{lang === 'fa' ? 'برنامه تعامل' : 'Planned'}</option>
                          <option value="engaged">{lang === 'fa' ? 'در حال تعامل' : 'Engaged'}</option>
                        </select>
                      </td>
                      <td><button type="button" className="icon-btn soft" onClick={() => setEditing(s)} aria-label={t('common.edit')}><Pencil size={15} /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {adding && <StakeholderModal open clientId={client.id} client={client} onClose={() => setAdding(false)} />}
      {editing && <StakeholderModal open clientId={client.id} client={client} item={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
