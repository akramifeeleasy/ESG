import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus } from 'lucide-react';
import type { Client, Pillar, Topic, TopicStatus } from '../../types';
import { useApp } from '../../context';
import { pillarColor, topicLibrary } from '../../data/content';
import {
  clamp, isMaterial, makeId, materialityColor, materialityKind, normalizeBi, topicMax,
} from '../../lib/esg';
import { fmtNum, fmtPct } from '../../lib/format';
import { Field, MaterialityBadge, Modal, PillarBadge, Ring, TopicStatusBadge } from '../../components/ui';

/* -------------------------- matrix chart ----------------------------- */

export function MaterialityChart({
  topics, threshold, onSelect, compactMode = false,
}: {
  topics: Topic[]; threshold: number; onSelect?: (id: string) => void; compactMode?: boolean;
}) {
  const { lang, t } = useApp();
  const W = 680;
  const H = compactMode ? 410 : 470;
  const left = 62;
  const right = 26;
  const top = 26;
  const bottom = 60;
  const pw = W - left - right;
  const ph = H - top - bottom;
  const xS = (v: number) => left + (clamp(v, 0, 5) / 5) * pw;
  const yS = (v: number) => top + (1 - clamp(v, 0, 5) / 5) * ph;
  const xT = xS(threshold);
  const yT = yS(threshold);
  const ticks = [0, 1, 2, 3, 4, 5];

  return (
    <div className="mat-chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="mat-chart" role="img" aria-label={t('mat.chartTitle')}>
        <rect x={left} y={top} width={pw} height={ph} rx="12" fill="#fbfaf6" />
        {/* quadrants */}
        <rect x={xT} y={top} width={Math.max(0, left + pw - xT)} height={Math.max(0, yT - top)} fill="rgba(201,148,62,.10)" />
        <rect x={left} y={top} width={Math.max(0, xT - left)} height={Math.max(0, yT - top)} fill="rgba(47,152,115,.07)" />
        <rect x={xT} y={yT} width={Math.max(0, left + pw - xT)} height={Math.max(0, top + ph - yT)} fill="rgba(59,111,168,.07)" />

        {/* grid + ticks */}
        {ticks.map((v) => (
          <g key={v}>
            <line x1={xS(v)} y1={top} x2={xS(v)} y2={top + ph} stroke="#e9e4d9" strokeWidth="1" />
            <line x1={left} y1={yS(v)} x2={left + pw} y2={yS(v)} stroke="#e9e4d9" strokeWidth="1" />
            <text x={xS(v)} y={top + ph + 22} textAnchor="middle" className="chart-tick">{fmtNum(v, lang)}</text>
            <text x={left - 14} y={yS(v) + 4} textAnchor="end" className="chart-tick">{fmtNum(v, lang)}</text>
          </g>
        ))}

        {/* threshold */}
        <line x1={xT} y1={top} x2={xT} y2={top + ph} stroke="#b57a22" strokeWidth="1.6" strokeDasharray="6 5" />
        <line x1={left} y1={yT} x2={left + pw} y2={yT} stroke="#b57a22" strokeWidth="1.6" strokeDasharray="6 5" />

        {/* axis titles */}
        <text x={left + pw / 2} y={H - 12} textAnchor="middle" className="chart-axis-title" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.chartX')}</text>
        <text x={18} y={top + ph / 2} textAnchor="middle" className="chart-axis-title" transform={`rotate(-90 18 ${top + ph / 2})`} direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.chartY')}</text>

        {/* quadrant labels */}
        <text x={left + pw - 10} y={top + 18} textAnchor="end" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.double')}</text>
        <text x={left + 10} y={top + 18} textAnchor="start" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.impact')}</text>
        <text x={left + pw - 10} y={top + ph - 10} textAnchor="end" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.financial')}</text>
        <text x={left + 10} y={top + ph - 10} textAnchor="start" className="chart-quad-label" direction={lang === 'fa' ? 'rtl' : 'ltr'}>{t('mat.none')}</text>

        {/* points */}
        {topics.map((tp, i) => {
          const kind = materialityKind(tp, threshold);
          const mat = kind !== 'none';
          const color = pillarColor[tp.category];
          return (
            <g key={tp.id} className="chart-point" onClick={() => onSelect?.(tp.id)} style={{ cursor: onSelect ? 'pointer' : 'default' }}>
              <title>{`${tp.name[lang]} — ${t('common.score')}: ${fmtNum(topicMax(tp), lang, 1)}`}</title>
              {mat && <circle cx={xS(tp.financial)} cy={yS(tp.impact)} r="21" fill={materialityColor(kind)} opacity="0.16" />}
              <circle
                cx={xS(tp.financial)} cy={yS(tp.impact)} r="15"
                fill={mat ? color : '#f4f1e9'} stroke={mat ? '#ffffff' : '#c3c9c3'} strokeWidth={mat ? 2.5 : 1.5}
              />
              <text x={xS(tp.financial)} y={yS(tp.impact) + 3.6} textAnchor="middle" className="chart-point-num" fill={mat ? '#fff' : '#5f6d67'}>
                {fmtNum(i + 1, lang)}
              </text>
            </g>
          );
        })}
        <rect x={left} y={top} width={pw} height={ph} rx="12" fill="none" stroke="#ded8ca" strokeWidth="1" />
      </svg>
    </div>
  );
}

/* -------------------------- topic editor ----------------------------- */

function TopicModal({
  open, clientId, client, topic, onClose,
}: {
  open: boolean; clientId: string; client: Client; topic?: Topic; onClose: () => void;
}) {
  const { lang, t, tv, updateClient, toast } = useApp();
  const existingIds = useMemo(() => new Set(client.topics.map((x) => x.libraryId)), [client.topics]);

  const [libraryId, setLibraryId] = useState('');
  const [nameFa, setNameFa] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [category, setCategory] = useState<Pillar>('E');
  const [impact, setImpact] = useState(3);
  const [financial, setFinancial] = useState(3);
  const [status, setStatus] = useState<TopicStatus>('draft');
  const [noteText, setNoteText] = useState('');
  const [noteSource, setNoteSource] = useState<'topic' | 'def' | 'text'>('text');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (topic) {
      setLibraryId(topic.libraryId);
      setNameFa(topic.name.fa);
      setNameEn(topic.name.en);
      setCategory(topic.category);
      setImpact(topic.impact);
      setFinancial(topic.financial);
      setStatus(topic.status);
      setNoteText(tv(topic.note));
      setNoteSource('topic');
    } else {
      setLibraryId('');
      setNameFa('');
      setNameEn('');
      setCategory('E');
      setImpact(3);
      setFinancial(3);
      setStatus('draft');
      setNoteText('');
      setNoteSource('text');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, topic?.id]);

  const options = topicLibrary.filter((d) => !existingIds.has(d.id) || d.id === topic?.libraryId);
  const selectedDef = topicLibrary.find((d) => d.id === libraryId);

  const onPick = (value: string) => {
    if (value === 'custom' || value === '') {
      setLibraryId(value);
      setNoteSource('text');
      if (value === 'custom' && !topic) {
        setNameFa(''); setNameEn(''); setImpact(3); setFinancial(3); setNoteText('');
      }
      return;
    }
    const def = topicLibrary.find((d) => d.id === value);
    if (!def) return;
    setLibraryId(value);
    setNameFa(def.name.fa);
    setNameEn(def.name.en);
    setCategory(def.category);
    setImpact(def.baseImpact);
    setFinancial(def.baseFinancial);
    setNoteText(tv(def.description));
    setNoteSource('def');
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = normalizeBi(nameFa, nameEn);
    if (!name.fa) { setError(t('mat.nameRequired')); return; }
    const note = noteSource === 'topic' && topic ? topic.note : noteSource === 'def' && selectedDef ? selectedDef.description : normalizeBi(noteText, noteText);
    const payload = {
      libraryId: libraryId && libraryId !== '' ? libraryId : 'custom',
      name, category,
      impact: Math.round(impact * 10) / 10,
      financial: Math.round(financial * 10) / 10,
      status, note,
    };
    if (topic) {
      updateClient(clientId, (c) => ({ ...c, topics: c.topics.map((x) => (x.id === topic.id ? { ...x, ...payload } : x)) }), { type: 'topic_updated', entityId: topic.id });
      toast(t('mat.updatedToast'));
    } else {
      const id = makeId('top');
      updateClient(clientId, (c) => ({ ...c, topics: [...c.topics, { id, ...payload }] }), { type: 'topic_added', entityId: id });
      toast(t('mat.addedToast'));
    }
    onClose();
  };

  return (
    <Modal
      open={open} onClose={onClose}
      title={topic ? t('mat.editTitle') : t('mat.addTitle')}
      subtitle={t('mat.editSub')}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" form="topic-form" className="btn btn-primary">{topic ? t('common.save') : t('mat.saveAdd')}</button>
        </>
      )}
    >
      <form id="topic-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('mat.fromLibrary')} className="span-2">
            <select className="input" value={libraryId} onChange={(e) => onPick(e.target.value)}>
              <option value="" disabled>{t('mat.choosePlaceholder')}</option>
              {options.map((d) => (
                <option key={d.id} value={d.id}>{d.name[lang]} · {t(`pillar.${d.category}`)}</option>
              ))}
              <option value="custom">{t('mat.customOption')}</option>
            </select>
          </Field>

          <Field label={t('mat.nameFa')} error={error || undefined}>
            <input className="input" dir="rtl" value={nameFa} onChange={(e) => setNameFa(e.target.value)} />
          </Field>
          <Field label={t('mat.nameEn')}>
            <input className="input" dir="ltr" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </Field>

          <Field label={t('mat.category')}>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Pillar)}>
              {(['E', 'S', 'G'] as Pillar[]).map((p) => <option key={p} value={p}>{t(`pillar.${p}`)}</option>)}
            </select>
          </Field>
          <div className="field">
            <span className="field-label">{t('mat.status')}</span>
            <div className="segmented">
              <button type="button" className={status === 'draft' ? 'active' : ''} onClick={() => setStatus('draft')}>{t('topicStatus.draft')}</button>
              <button type="button" className={status === 'validated' ? 'active' : ''} onClick={() => setStatus('validated')}>{t('topicStatus.validated')}</button>
            </div>
          </div>

          <Field label={t('mat.impactScore')} hint={t('mat.scaleHint')}>
            <div className="slider-row">
              <input type="range" min={0} max={5} step={0.1} value={impact} onChange={(e) => setImpact(Number(e.target.value))} />
              <span className="slider-value">{fmtNum(impact, lang, 1)}</span>
            </div>
          </Field>
          <Field label={t('mat.financialScore')} hint={t('mat.scaleHint')}>
            <div className="slider-row">
              <input type="range" min={0} max={5} step={0.1} value={financial} onChange={(e) => setFinancial(Number(e.target.value))} />
              <span className="slider-value">{fmtNum(financial, lang, 1)}</span>
            </div>
          </Field>

          <Field label={t('mat.note')} className="span-2">
            <textarea
              className="input textarea" rows={3} value={noteText}
              onChange={(e) => { setNoteText(e.target.value); setNoteSource('text'); }}
              placeholder={t('mat.notePlaceholder')}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

/* ----------------------------- main tab ------------------------------ */

export default function MaterialityTab({ client }: { client: Client }) {
  const { state, lang, t, tv, updateState } = useApp();
  const threshold = state.threshold;
  const [editing, setEditing] = useState<Topic | null>(null);
  const [adding, setAdding] = useState(false);

  const topics = client.topics;
  const kinds = topics.map((tp) => materialityKind(tp, threshold));
  const material = topics.filter((tp) => isMaterial(tp, threshold));
  const double = kinds.filter((k) => k === 'double').length;
  const validated = topics.filter((tp) => tp.status === 'validated').length;
  const avg = topics.length ? topics.reduce((a, tp) => a + topicMax(tp), 0) / topics.length : 0;

  const priority = useMemo(
    () => [...topics].sort((a, b) => topicMax(b) - topicMax(a)).slice(0, 5),
    [topics]
  );

  const setThreshold = (v: number) => updateState((prev) => ({ ...prev, threshold: v }));

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('mat.title')}</h2>
          <p className="section-sub">{t('mat.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={17} />{t('mat.add')}</button>
      </div>

      <div className="stat-grid four">
        <div className="card stat-card"><span className="stat-icon tone-gold"><span className="stat-dot" /></span><div><strong>{fmtNum(material.length, lang)}</strong><small>{t('mat.materialCount')}</small></div><em>{t('common.from')} {fmtNum(topics.length, lang)}</em></div>
        <div className="card stat-card"><span className="stat-icon tone-gold"><span className="stat-dot" /></span><div><strong>{fmtNum(double, lang)}</strong><small>{t('mat.doubleCount')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-green"><span className="stat-dot" /></span><div><strong>{fmtNum(validated, lang)}</strong><small>{t('mat.validatedCount')}</small></div><em>{fmtPct(topics.length ? (validated / topics.length) * 100 : 0, lang)}</em></div>
        <div className="card stat-card"><span className="stat-icon tone-blue"><span className="stat-dot" /></span><div><strong>{fmtNum(avg, lang, 1)}</strong><small>{t('mat.avgScore')}</small></div><em>/ {fmtNum(5, lang)}</em></div>
      </div>

      <div className="mat-top-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('mat.chartTitle')}</h2>
              <p className="card-sub">{t('mat.chartSub')}</p>
            </div>
          </div>
          <MaterialityChart topics={topics} threshold={threshold} onSelect={(id) => { const tp = topics.find((x) => x.id === id); if (tp) setEditing(tp); }} />
          <div className="chart-legend">
            {(['E', 'S', 'G'] as Pillar[]).map((p) => (
              <span key={p}><i style={{ background: pillarColor[p] }} />{t(`pillar.${p}`)}</span>
            ))}
          </div>
          <div className="threshold-box">
            <div className="threshold-head">
              <strong>{t('mat.threshold')}</strong>
              <span className="threshold-value">{fmtNum(threshold, lang, 1)} / {fmtNum(5, lang)}</span>
            </div>
            <div className="slider-row">
              <span className="slider-edge">{fmtNum(2, lang)}</span>
              <input type="range" min={2} max={4.5} step={0.1} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} aria-label={t('mat.threshold')} />
              <span className="slider-edge">{fmtNum(4.5, lang, 1)}</span>
            </div>
            <p className="field-hint">{t('mat.thresholdHint')}</p>
          </div>
        </section>

        <section className="card priority-card">
          <div className="card-head">
            <div>
              <h2 className="card-title">{t('mat.keyTitle')}</h2>
              <p className="card-sub">{t('mat.keySub')}</p>
            </div>
          </div>
          <div className="priority-list">
            {priority.map((tp) => {
              const idx = topics.findIndex((x) => x.id === tp.id);
              const kind = materialityKind(tp, threshold);
              const mat = kind !== 'none';
              return (
                <button type="button" key={tp.id} className="priority-row" onClick={() => setEditing(tp)}>
                  <span className="priority-num" style={{ background: mat ? pillarColor[tp.category] : '#f0ede5', color: mat ? '#fff' : '#6d7872' }}>{fmtNum(idx + 1, lang)}</span>
                  <span className="priority-main">
                    <strong>{tv(tp.name)}</strong>
                    <small><PillarBadge category={tp.category} compact /> {t('mat.colImpact')} {fmtNum(tp.impact, lang, 1)} · {t('mat.colFinancial')} {fmtNum(tp.financial, lang, 1)}</small>
                  </span>
                  <MaterialityBadge kind={kind} />
                </button>
              );
            })}
            {priority.length === 0 && <p className="muted-card-text">{t('mat.noTopics')}</p>}
          </div>
          <div className="priority-foot">
            <Ring value={topics.length ? (material.length / topics.length) * 100 : 0} size={62} stroke={6} />
            <div>
              <strong>{t('mat.priorityTopics')}</strong>
              <small>{lang === 'fa' ? `${fmtNum(material.length, lang)} از ${fmtNum(topics.length, lang)} موضوع مادی است` : `${material.length} of ${topics.length} topics are material`}</small>
            </div>
          </div>
        </section>
      </div>

      <section className="card table-card">
        <div className="card-head">
          <div>
            <h2 className="card-title">{t('mat.tableTitle')}</h2>
            <p className="card-sub">{t('mat.tableSub', { n: fmtNum(topics.length, lang) })}</p>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>{t('mat.colTopic')}</th>
                <th>{t('mat.category')}</th>
                <th>{t('mat.colImpact')}</th>
                <th>{t('mat.colFinancial')}</th>
                <th>{t('mat.colResult')}</th>
                <th>{t('mat.colStatus')}</th>
                <th>{t('mat.colAction')}</th>
              </tr>
            </thead>
            <tbody>
              {topics.map((tp, i) => (
                <tr key={tp.id}>
                  <td className="num-cell">{fmtNum(i + 1, lang)}</td>
                  <td><strong className="cell-title">{tv(tp.name)}</strong></td>
                  <td><PillarBadge category={tp.category} compact /></td>
                  <td><span className="score-pill" style={{ color: tp.impact >= threshold ? '#166347' : '#6b7670' }}>{fmtNum(tp.impact, lang, 1)}</span></td>
                  <td><span className="score-pill" style={{ color: tp.financial >= threshold ? '#2c5b8f' : '#6b7670' }}>{fmtNum(tp.financial, lang, 1)}</span></td>
                  <td><MaterialityBadge kind={materialityKind(tp, threshold)} /></td>
                  <td><TopicStatusBadge status={tp.status} /></td>
                  <td><button type="button" className="icon-btn soft" onClick={() => setEditing(tp)} aria-label={t('common.edit')}><Pencil size={15} /></button></td>
                </tr>
              ))}
              {topics.length === 0 && (
                <tr><td colSpan={8} className="table-empty">{t('mat.noTopics')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {adding && <TopicModal open clientId={client.id} client={client} onClose={() => setAdding(false)} />}
      {editing && <TopicModal open clientId={client.id} client={client} topic={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
