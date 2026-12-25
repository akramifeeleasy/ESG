import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, FileCheck2, Paperclip, Pencil, Plus, Search } from 'lucide-react';
import type { Client, DataRequest, DataStatus, Pillar } from '../../types';
import { useApp } from '../../context';
import { dataLibrary, dataStatusLabel, pillarColor } from '../../data/content';
import { dataProgress, dataWeight, evidenceCoverage, makeId, normalizeBi } from '../../lib/esg';
import { fmtNum, fmtPct, fmtValue } from '../../lib/format';
import { Avatar, DataStatusBadge, EmptyState, Field, Modal, PillarBadge, ProgressBar } from '../../components/ui';

function DataModal({
  open, clientId, client, item, onClose,
}: {
  open: boolean; clientId: string; client: Client; item?: DataRequest; onClose: () => void;
}) {
  const { state, lang, t, tv, updateClient, toast } = useApp();
  const existing = useMemo(() => new Set(client.dataRequests.map((d) => d.libraryId)), [client.dataRequests]);
  const options = dataLibrary.filter((d) => !existing.has(d.id) && d.id !== item?.libraryId);

  const [libraryId, setLibraryId] = useState('');
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<Pillar>('E');
  const [unit, setUnit] = useState('');
  const [ownerId, setOwnerId] = useState(client.leadId);
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<DataStatus>('requested');
  const [evidence, setEvidence] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteTouched, setNoteTouched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setNoteTouched(false);
    if (item) {
      setLibraryId(item.libraryId);
      setTitleFa(item.title.fa);
      setTitleEn(item.title.en);
      setCategory(item.category);
      setUnit(item.unit);
      setOwnerId(item.ownerId);
      setValue(item.value);
      setStatus(item.status);
      setEvidence(item.evidence);
      setNoteText(tv(item.note));
    } else {
      setLibraryId('');
      setTitleFa(''); setTitleEn('');
      setCategory('E'); setUnit('');
      setOwnerId(client.leadId);
      setValue(''); setStatus('requested'); setEvidence(false); setNoteText('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const pickDef = (id: string) => {
    setLibraryId(id);
    if (id === 'custom' || !id) return;
    const def = dataLibrary.find((d) => d.id === id);
    if (!def) return;
    setTitleFa(def.title.fa); setTitleEn(def.title.en);
    setCategory(def.category); setUnit(def.unit);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const title = normalizeBi(titleFa, titleEn);
    if (!title.fa) { setError(t('data.titleRequired')); return; }
    const note = item && !noteTouched ? item.note : normalizeBi(noteText, noteText);
    const payload = {
      libraryId: libraryId || 'custom',
      title, category, unit: unit.trim(), ownerId, status, value: value.trim(), evidence, note,
    };
    if (item) {
      updateClient(clientId, (c) => ({ ...c, dataRequests: c.dataRequests.map((d) => (d.id === item.id ? { ...d, ...payload } : d)) }), { type: 'data_updated', entityId: item.id });
      toast(t('data.updatedToast'));
    } else {
      const id = makeId('dr');
      updateClient(clientId, (c) => ({ ...c, dataRequests: [...c.dataRequests, { id, ...payload }] }), { type: 'data_added', entityId: id });
      toast(t('data.addedToast'));
    }
    onClose();
  };

  return (
    <Modal
      open={open} onClose={onClose}
      title={item ? t('data.editTitle') : t('data.addTitle')}
      subtitle={t('data.editSub')}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" form="data-form" className="btn btn-primary">{item ? t('common.save') : t('data.saveAdd')}</button>
        </>
      )}
    >
      <form id="data-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          {!item && (
            <Field label={t('data.fromLibrary')} className="span-2">
              <select className="input" value={libraryId} onChange={(e) => pickDef(e.target.value)}>
                <option value="" disabled>{t('data.choosePlaceholder')}</option>
                {options.map((d) => <option key={d.id} value={d.id}>{d.title[lang]} · {t(`pillar.${d.category}`)}</option>)}
                <option value="custom">{t('data.customOption')}</option>
              </select>
            </Field>
          )}
          <Field label={t('data.titleFa')} error={error || undefined}>
            <input className="input" dir="rtl" value={titleFa} onChange={(e) => setTitleFa(e.target.value)} />
          </Field>
          <Field label={t('data.titleEn')}>
            <input className="input" dir="ltr" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
          </Field>
          <Field label={t('mat.category')}>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Pillar)}>
              {(['E', 'S', 'G'] as Pillar[]).map((p) => <option key={p} value={p}>{t(`pillar.${p}`)}</option>)}
            </select>
          </Field>
          <Field label={t('common.unit')}>
            <input className="input" dir="ltr" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="MWh, tCO₂e, %" />
          </Field>
          <Field label={t('data.owner')}>
            <select className="input" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              {state.team.map((m) => <option key={m.id} value={m.id}>{tv(m.name)}</option>)}
            </select>
          </Field>
          <Field label={t('data.status')}>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as DataStatus)}>
              {(['requested', 'in_progress', 'submitted', 'validated'] as DataStatus[]).map((s) => <option key={s} value={s}>{dataStatusLabel(s, lang)}</option>)}
            </select>
          </Field>
          <Field label={t('data.value')}>
            <input className="input" dir="ltr" value={value} onChange={(e) => setValue(e.target.value)} placeholder={t('data.valuePlaceholder')} />
          </Field>
          <div className="field">
            <span className="field-label">{t('common.evidence')}</span>
            <label className="check-card simple">
              <input type="checkbox" checked={evidence} onChange={(e) => setEvidence(e.target.checked)} />
              <span className="check-box">{evidence && <CheckCircle2 size={13} />}</span>
              <span className="check-text"><strong>{t('data.evidenceLabel')}</strong><small>{t('data.evidenceHint')}</small></span>
            </label>
          </div>
          <Field label={t('common.note')} className="span-2">
            <textarea className="input textarea" rows={2} value={noteText} onChange={(e) => { setNoteText(e.target.value); setNoteTouched(true); }} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export default function DataTab({ client }: { client: Client }) {
  const { state, lang, t, tv, updateClient } = useApp();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<DataRequest | null>(null);
  const [search, setSearch] = useState('');
  const [pillar, setPillar] = useState<'all' | Pillar>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DataStatus>('all');

  const items = client.dataRequests;
  const completeness = dataProgress(client);
  const validated = items.filter((d) => d.status === 'validated').length;
  const submitted = items.filter((d) => d.status === 'submitted').length;
  const evCov = evidenceCoverage(client);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((d) => {
      if (pillar !== 'all' && d.category !== pillar) return false;
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (q && !`${d.title.fa} ${d.title.en} ${tv(d.title)}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, pillar, statusFilter, lang, tv]);

  const pillarProgress = useMemo(() => (['E', 'S', 'G'] as Pillar[]).map((p) => {
    const list = items.filter((d) => d.category === p);
    const avg = list.length ? (list.reduce((a, d) => a + dataWeight(d.status), 0) / list.length) * 100 : 0;
    return { pillar: p, count: list.length, progress: avg };
  }), [items]);

  const quickStatus = (d: DataRequest, status: DataStatus) => {
    updateClient(client.id, (c) => ({ ...c, dataRequests: c.dataRequests.map((x) => (x.id === d.id ? { ...x, status } : x)) }), { type: 'data_status', entityId: d.id, value: status });
  };

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('data.title')}</h2>
          <p className="section-sub">{t('data.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={17} />{t('data.add')}</button>
      </div>

      <div className="stat-grid four">
        <div className="card stat-card"><span className="stat-icon tone-blue"><span className="stat-dot" /></span><div><strong>{fmtPct(completeness, lang)}</strong><small>{t('data.completeness')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-green"><span className="stat-dot" /></span><div><strong>{fmtNum(validated, lang)}</strong><small>{t('data.validated')}</small></div><em>{t('common.from')} {fmtNum(items.length, lang)}</em></div>
        <div className="card stat-card"><span className="stat-icon tone-gold"><span className="stat-dot" /></span><div><strong>{fmtNum(submitted, lang)}</strong><small>{t('data.submitted')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-purple"><span className="stat-dot" /></span><div><strong>{fmtPct(evCov, lang)}</strong><small>{t('data.evidence')}</small></div></div>
      </div>

      <section className="card">
        <div className="card-head">
          <div>
            <h2 className="card-title">{t('data.byPillar')}</h2>
          </div>
          <div className="pillar-progress-legend">
            {pillarProgress.map((p) => <span key={p.pillar}><i style={{ background: pillarColor[p.pillar] }} />{t(`pillar.${p.pillar}`)}</span>)}
          </div>
        </div>
        <div className="pillar-progress-grid">
          {pillarProgress.map((p) => (
            <div key={p.pillar} className="pillar-progress-item">
              <div className="pp-head">
                <PillarBadge category={p.pillar} compact />
                <span>{fmtNum(p.count, lang)} {lang === 'fa' ? 'درخواست' : 'requests'}</span>
                <strong>{fmtPct(p.progress, lang)}</strong>
              </div>
              <ProgressBar value={p.progress} color={pillarColor[p.pillar]} />
            </div>
          ))}
        </div>
      </section>

      <section className="card table-card">
        <div className="card-head">
          <div>
            <h2 className="card-title">{t('data.tableTitle')}</h2>
            <p className="card-sub">{t('data.tableSub', { n: fmtNum(items.length, lang), m: fmtNum(validated, lang) })}</p>
          </div>
        </div>
        <div className="table-filters">
          <div className="search-box compact">
            <Search size={16} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('data.search')} aria-label={t('common.search')} />
          </div>
          <select className="input input-sm filter-select" value={pillar} onChange={(e) => setPillar(e.target.value as 'all' | Pillar)}>
            <option value="all">{t('data.filterAll')}</option>
            {(['E', 'S', 'G'] as Pillar[]).map((p) => <option key={p} value={p}>{t(`pillar.${p}`)}</option>)}
          </select>
          <select className="input input-sm filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | DataStatus)}>
            <option value="all">{t('data.allStatuses')}</option>
            {(['requested', 'in_progress', 'submitted', 'validated'] as DataStatus[]).map((s) => <option key={s} value={s}>{dataStatusLabel(s, lang)}</option>)}
          </select>
        </div>
        {filtered.length === 0 ? (
          <EmptyState icon={FileCheck2} title={t('data.empty')} action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setPillar('all'); setStatusFilter('all'); }}>{t('common.resetFilters')}</button>} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('data.colRequest')}</th>
                  <th>{t('data.colOwner')}</th>
                  <th>{t('data.colValue')}</th>
                  <th>{t('data.colEvidence')}</th>
                  <th>{t('data.colStatus')}</th>
                  <th>{t('mat.colAction')}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d) => {
                  const owner = state.team.find((m) => m.id === d.ownerId);
                  return (
                    <tr key={d.id}>
                      <td>
                        <div className="data-request-cell">
                          <PillarBadge category={d.category} compact />
                          <div>
                            <strong className="cell-title">{tv(d.title)}</strong>
                            <small>{t(`pillar.${d.category}`)}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="member-inline"><Avatar member={owner} size={26} /><span>{owner ? tv(owner.name) : '—'}</span></span>
                      </td>
                      <td><span className="value-cell" dir={lang === 'fa' ? 'rtl' : 'ltr'}>{fmtValue(d.value, d.unit, lang)}</span></td>
                      <td>
                        {d.evidence
                          ? <span className="evidence yes"><Paperclip size={13} />{t('data.evidenceYes')}</span>
                          : <span className="evidence no"><Paperclip size={13} />{t('data.evidenceNo')}</span>}
                      </td>
                      <td>
                        <select
                          className="input input-sm table-select status-select"
                          value={d.status}
                          aria-label={t('data.colStatus')}
                          onChange={(e) => quickStatus(d, e.target.value as DataStatus)}
                        >
                          {(['requested', 'in_progress', 'submitted', 'validated'] as DataStatus[]).map((s) => <option key={s} value={s}>{dataStatusLabel(s, lang)}</option>)}
                        </select>
                      </td>
                      <td><button type="button" className="icon-btn soft" onClick={() => setEditing(d)} aria-label={t('common.edit')}><Pencil size={15} /></button></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {adding && <DataModal open clientId={client.id} client={client} onClose={() => setAdding(false)} />}
      {editing && <DataModal open clientId={client.id} client={client} item={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
