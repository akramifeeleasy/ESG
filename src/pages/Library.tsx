import { useMemo, useState } from 'react';
import { BookOpen, Plus, Search } from 'lucide-react';
import type { Client, Pillar } from '../types';
import { useApp } from '../context';
import { actionLibrary, dataLibrary, pillarColor, topicLibrary } from '../data/content';
import { addDaysISO, makeId, normalizeBi } from '../lib/esg';
import { fmtNum } from '../lib/format';
import { EmptyState, Field, ForwardArrow, Modal, PillarBadge, PriorityBadge } from '../components/ui';

type LibTab = 'topics' | 'actions' | 'data';
type ApplyTarget = { kind: LibTab; id: string } | null;

export default function Library() {
  const { state, lang, t, toast, updateClient } = useApp();
  const [tab, setTab] = useState<LibTab>('topics');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<ApplyTarget>(null);
  const [clientId, setClientId] = useState(state.clients[0]?.id ?? '');

  const q = search.trim().toLowerCase();
  const tabs: { key: LibTab; label: string; count: number }[] = [
    { key: 'topics', label: t('lib.tab.topics'), count: topicLibrary.length },
    { key: 'actions', label: t('lib.tab.actions'), count: actionLibrary.length },
    { key: 'data', label: t('lib.tab.data'), count: dataLibrary.length },
  ];

  const filteredTopics = useMemo(
    () => topicLibrary.filter((d) => !q || `${d.name.fa} ${d.name.en} ${d.name[lang]}`.toLowerCase().includes(q)),
    [q, lang]
  );
  const filteredActions = useMemo(
    () => actionLibrary.filter((d) => !q || `${d.title.fa} ${d.title.en} ${d.title[lang]}`.toLowerCase().includes(q)),
    [q, lang]
  );
  const filteredData = useMemo(
    () => dataLibrary.filter((d) => !q || `${d.title.fa} ${d.title.en} ${d.title[lang]}`.toLowerCase().includes(q)),
    [q, lang]
  );

  const apply = () => {
    if (!target || !clientId) return;
    const client = state.clients.find((c) => c.id === clientId);
    if (!client) return;
    let exists = false;
    let newEntityId = '';

    if (target.kind === 'topics') {
      const def = topicLibrary.find((d) => d.id === target.id);
      if (!def) return;
      exists = client.topics.some((tp) => tp.libraryId === def.id);
      if (!exists) {
        newEntityId = makeId('top');
        updateClient(client.id, (c) => ({
          ...c,
          topics: [...c.topics, {
            id: newEntityId, libraryId: def.id, name: def.name, category: def.category,
            impact: def.baseImpact, financial: def.baseFinancial, status: 'draft', note: def.description,
          }],
        }), { type: 'library_applied' });
      }
    } else if (target.kind === 'actions') {
      const def = actionLibrary.find((d) => d.id === target.id);
      if (!def) return;
      exists = client.actions.some((a) => a.libraryId === def.id);
      if (!exists) {
        newEntityId = makeId('act');
        const linked = [...client.topics].filter((tp) => tp.category === def.category).sort((a, b) => Math.max(b.impact, b.financial) - Math.max(a.impact, a.financial))[0];
        updateClient(client.id, (c) => ({
          ...c,
          actions: [...c.actions, {
            id: newEntityId, libraryId: def.id, title: def.title, category: def.category,
            topicId: linked?.id, ownerId: c.leadId, priority: def.priority, status: 'planned',
            due: addDaysISO(30), progress: 0, description: def.description,
          }],
        }), { type: 'library_applied' });
      }
    } else {
      const def = dataLibrary.find((d) => d.id === target.id);
      if (!def) return;
      exists = client.dataRequests.some((d) => d.libraryId === def.id);
      if (!exists) {
        newEntityId = makeId('dr');
        updateClient(client.id, (c) => ({
          ...c,
          dataRequests: [...c.dataRequests, {
            id: newEntityId, libraryId: def.id, title: def.title, category: def.category, unit: def.unit,
            ownerId: c.leadId, status: 'requested', value: '', evidence: false, note: { fa: '', en: '' },
          }],
        }), { type: 'library_applied' });
      }
    }
    void newEntityId;
    toast(exists ? t('lib.existsToast') : t('lib.appliedToast'));
    setTarget(null);
  };

  return (
    <div className="page-enter">
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('lib.eyebrow')}</span>
          <h1>{t('lib.title')}</h1>
          <p>{t('lib.sub')}</p>
        </div>
      </div>

      <div className="library-toolbar card">
        <div className="lib-tabs">
          {tabs.map((tb) => (
            <button type="button" key={tb.key} className={`lib-tab ${tab === tb.key ? 'active' : ''}`} onClick={() => setTab(tb.key)}>
              <span>{tb.label}</span><em>{fmtNum(tb.count, lang)}</em>
            </button>
          ))}
        </div>
        <div className="search-box compact lib-search">
          <Search size={16} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('lib.search')} aria-label={t('common.search')} />
        </div>
      </div>

      <p className="inline-hint"><BookOpen size={14} /> {t('lib.applyNote')}</p>

      {tab === 'topics' && (
        filteredTopics.length === 0 ? <div className="card"><EmptyState icon={Search} title={t('lib.empty')} /></div> : (
          <div className="lib-grid">
            {filteredTopics.map((d) => (
              <article key={d.id} className="card lib-card">
                <div className="lib-card-top">
                  <PillarBadge category={d.category} />
                  <span className="lib-source">{t('lib.source')}</span>
                </div>
                <h3>{d.name[lang]}</h3>
                <p>{d.description[lang]}</p>
                <div className="lib-meta">
                  <span className="score-mini" style={{ borderColor: `${pillarColor[d.category]}33` }}>
                    <i style={{ background: pillarColor[d.category] }} />
                    {t('lib.score', { i: fmtNum(d.baseImpact, lang, 1), f: fmtNum(d.baseFinancial, lang, 1) })}
                  </span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm lib-btn" onClick={() => setTarget({ kind: 'topics', id: d.id })}>
                  <Plus size={15} />{t('lib.apply')}
                </button>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'actions' && (
        filteredActions.length === 0 ? <div className="card"><EmptyState icon={Search} title={t('lib.empty')} /></div> : (
          <div className="lib-grid">
            {filteredActions.map((d) => (
              <article key={d.id} className="card lib-card">
                <div className="lib-card-top">
                  <PillarBadge category={d.category} />
                  <PriorityBadge priority={d.priority} />
                </div>
                <h3>{d.title[lang]}</h3>
                <p>{d.description[lang]}</p>
                <div className="lib-meta">
                  <span className="muted-meta">{t('lib.priority', { p: lang === 'fa' ? { low: 'کم', medium: 'متوسط', high: 'زیاد' }[d.priority] : { low: 'Low', medium: 'Medium', high: 'High' }[d.priority] })}</span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm lib-btn" onClick={() => setTarget({ kind: 'actions', id: d.id })}>
                  <Plus size={15} />{t('lib.apply')}
                </button>
              </article>
            ))}
          </div>
        )
      )}

      {tab === 'data' && (
        filteredData.length === 0 ? <div className="card"><EmptyState icon={Search} title={t('lib.empty')} /></div> : (
          <div className="lib-grid">
            {filteredData.map((d) => (
              <article key={d.id} className="card lib-card">
                <div className="lib-card-top">
                  <PillarBadge category={d.category} />
                  <span className="unit-chip" dir="ltr">{d.unit}</span>
                </div>
                <h3>{d.title[lang]}</h3>
                <p>{t('lib.unit', { u: d.unit })} · {t('lib.source')}</p>
                <div className="lib-meta">
                  <span className="muted-meta">{t(`pillar.${d.category}`)}</span>
                </div>
                <button type="button" className="btn btn-secondary btn-sm lib-btn" onClick={() => setTarget({ kind: 'data', id: d.id })}>
                  <Plus size={15} />{t('lib.apply')}
                </button>
              </article>
            ))}
          </div>
        )
      )}

      <Modal
        open={!!target}
        onClose={() => setTarget(null)}
        title={t('lib.applyTitle')}
        subtitle={t('lib.applySub')}
        size="sm"
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setTarget(null)}>{t('common.cancel')}</button>
            <button type="button" className="btn btn-primary" onClick={apply} disabled={!clientId}>{t('lib.applyConfirm')} <ForwardArrow size={15} /></button>
          </>
        )}
      >
        {state.clients.length === 0 ? (
          <p className="muted-card-text">{t('empty.text')}</p>
        ) : (
          <Field label={t('lib.selectClient')}>
            <select className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {state.clients.map((c) => <option key={c.id} value={c.id}>{c.name[lang]} · {t(`stage.${c.stage}`)}</option>)}
            </select>
          </Field>
        )}
        {target && (
          <div className="apply-preview">
            <span className="eyebrow">{t('lib.applyTitle')}</span>
            <strong>{target.kind === 'topics' ? topicLibrary.find((d) => d.id === target.id)?.name[lang] : target.kind === 'actions' ? actionLibrary.find((d) => d.id === target.id)?.title[lang] : dataLibrary.find((d) => d.id === target.id)?.title[lang]}</strong>
            <small>{t('lib.applyNote')}</small>
          </div>
        )}
      </Modal>
    </div>
  );
}
