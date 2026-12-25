import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CalendarDays, CheckCircle2, CircleDot, Flag, Plus } from 'lucide-react';
import type { Action, ActionStatus, Client, Pillar, Priority } from '../../types';
import { useApp } from '../../context';
import { pillarColor } from '../../data/content';
import { actionProgressValue, addDaysISO, clamp, daysUntil, isActionOverdue, makeId, normalizeBi } from '../../lib/esg';
import { fmtDate, fmtNum, fmtPct } from '../../lib/format';
import { Avatar, Field, Modal, PillarBadge, PriorityBadge, ProgressBar } from '../../components/ui';

const STATUS_PROGRESS: Record<ActionStatus, number> = { planned: 0, in_progress: 35, done: 100 };

function ActionModal({
  open, clientId, client, item, onClose,
}: {
  open: boolean; clientId: string; client: Client; item?: Action; onClose: () => void;
}) {
  const { state, lang, t, tv, updateClient, toast } = useApp();
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<Pillar>('E');
  const [topicId, setTopicId] = useState('');
  const [ownerId, setOwnerId] = useState(client.leadId);
  const [priority, setPriority] = useState<Priority>('medium');
  const [status, setStatus] = useState<ActionStatus>('planned');
  const [due, setDue] = useState(addDaysISO(30));
  const [progress, setProgress] = useState(0);
  const [descText, setDescText] = useState('');
  const [descTouched, setDescTouched] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError(''); setDescTouched(false);
    if (item) {
      setTitleFa(item.title.fa); setTitleEn(item.title.en);
      setCategory(item.category); setTopicId(item.topicId ?? ''); setOwnerId(item.ownerId);
      setPriority(item.priority); setStatus(item.status); setDue(item.due);
      setProgress(item.status === 'done' ? 100 : item.status === 'planned' ? 0 : item.progress);
      setDescText(tv(item.description));
    } else {
      setTitleFa(''); setTitleEn(''); setCategory('E'); setTopicId(''); setOwnerId(client.leadId);
      setPriority('medium'); setStatus('planned'); setDue(addDaysISO(30)); setProgress(0); setDescText('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const onTopic = (id: string) => {
    setTopicId(id);
    const tp = client.topics.find((x) => x.id === id);
    if (tp) setCategory(tp.category);
  };

  const onStatus = (s: ActionStatus) => {
    setStatus(s);
    if (s === 'planned') setProgress(0);
    else if (s === 'done') setProgress(100);
    else if (progress === 0 || progress === 100) setProgress(STATUS_PROGRESS.in_progress);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const title = normalizeBi(titleFa, titleEn);
    if (!title.fa) { setError(t('act.titleRequired')); return; }
    const normalizedProgress = status === 'done' ? 100 : status === 'planned' ? 0 : clamp(Math.round(progress), 5, 95);
    const description = item && !descTouched ? item.description : normalizeBi(descText, descText);
    const payload = {
      title, category, topicId: topicId || undefined, ownerId, priority, status,
      due: due || addDaysISO(30), progress: normalizedProgress, description,
    };
    if (item) {
      updateClient(clientId, (c) => ({ ...c, actions: c.actions.map((a) => (a.id === item.id ? { ...a, ...payload } : a)) }), { type: 'action_updated', entityId: item.id });
      toast(t('act.updatedToast'));
    } else {
      const id = makeId('act');
      updateClient(clientId, (c) => ({ ...c, actions: [...c.actions, { id, ...payload }] }), { type: 'action_added', entityId: id });
      toast(t('act.addedToast'));
    }
    onClose();
  };

  return (
    <Modal
      open={open} onClose={onClose}
      title={item ? t('act.editTitle') : t('act.addTitle')}
      subtitle={t('act.editSub')}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" form="action-form" className="btn btn-primary">{item ? t('common.save') : t('act.saveAdd')}</button>
        </>
      )}
    >
      <form id="action-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('act.titleFa')} error={error || undefined}>
            <input className="input" dir="rtl" value={titleFa} onChange={(e) => setTitleFa(e.target.value)} />
          </Field>
          <Field label={t('act.titleEn')}>
            <input className="input" dir="ltr" value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
          </Field>
          <Field label={t('act.topic')}>
            <select className="input" value={topicId} onChange={(e) => onTopic(e.target.value)}>
              <option value="">{t('act.noTopic')}</option>
              {client.topics.map((tp) => <option key={tp.id} value={tp.id}>{tv(tp.name)}</option>)}
            </select>
          </Field>
          <Field label={t('mat.category')}>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Pillar)}>
              {(['E', 'S', 'G'] as Pillar[]).map((p) => <option key={p} value={p}>{t(`pillar.${p}`)}</option>)}
            </select>
          </Field>
          <Field label={t('act.owner')}>
            <select className="input" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              {state.team.map((m) => <option key={m.id} value={m.id}>{tv(m.name)}</option>)}
            </select>
          </Field>
          <Field label={t('common.priority')}>
            <select className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {(['low', 'medium', 'high'] as Priority[]).map((p) => <option key={p} value={p}>{lang === 'fa' ? { low: 'کم', medium: 'متوسط', high: 'زیاد' }[p] : { low: 'Low', medium: 'Medium', high: 'High' }[p]}</option>)}
            </select>
          </Field>
          <Field label={t('act.due')}>
            <div className="input-with-icon"><CalendarDays size={16} /><input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} /></div>
          </Field>
          <div className="field">
            <span className="field-label">{t('common.status')}</span>
            <div className="segmented three">
              {(['planned', 'in_progress', 'done'] as ActionStatus[]).map((s) => (
                <button type="button" key={s} className={status === s ? 'active' : ''} onClick={() => onStatus(s)}>
                  {lang === 'fa' ? { planned: 'برنامه‌ریزی', in_progress: 'در حال اجرا', done: 'انجام‌شده' }[s] : { planned: 'Planned', in_progress: 'In progress', done: 'Done' }[s]}
                </button>
              ))}
            </div>
          </div>
          <Field label={t('common.progress')} hint={status === 'in_progress' ? undefined : t('act.progressAuto')} className="span-2">
            <div className="slider-row">
              <input type="range" min={0} max={100} step={5} value={progress} disabled={status !== 'in_progress'} onChange={(e) => setProgress(Number(e.target.value))} />
              <span className="slider-value">{fmtPct(progress, lang)}</span>
            </div>
          </Field>
          <Field label={t('act.description')} className="span-2">
            <textarea className="input textarea" rows={3} value={descText} onChange={(e) => { setDescText(e.target.value); setDescTouched(true); }} placeholder={t('act.descriptionPh')} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

export default function ActionsTab({ client }: { client: Client }) {
  const { state, lang, t, tv, updateClient, toast } = useApp();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Action | null>(null);

  const actions = client.actions;
  const open = actions.filter((a) => a.status !== 'done');
  const inProgress = actions.filter((a) => a.status === 'in_progress');
  const done = actions.filter((a) => a.status === 'done');
  const overdue = open.filter(isActionOverdue).length;

  const columns = useMemo(() => ([
    { status: 'planned' as ActionStatus, label: t('act.colPlanned'), items: actions.filter((a) => a.status === 'planned'), color: '#8a97a0' },
    { status: 'in_progress' as ActionStatus, label: t('act.colInProgress'), items: inProgress, color: '#3b6fa8' },
    { status: 'done' as ActionStatus, label: t('act.colDone'), items: done, color: '#1f8a62' },
  ]), [actions, inProgress, done, t]);

  const moveNext = (a: Action) => {
    let next: ActionStatus = 'in_progress';
    let progress = 20;
    if (a.status === 'planned') { next = 'in_progress'; progress = 20; }
    else if (a.status === 'in_progress') { next = 'done'; progress = 100; }
    else { next = 'in_progress'; progress = 60; }
    updateClient(client.id, (c) => ({
      ...c,
      actions: c.actions.map((x) => (x.id === a.id ? { ...x, status: next, progress } : x)),
    }), { type: 'action_moved', entityId: a.id, value: next });
    toast(t('act.movedToast'));
  };

  const nextLabel = (s: ActionStatus) => (s === 'planned' ? t('act.start') : s === 'in_progress' ? t('act.complete') : t('act.reopen'));

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('act.title')}</h2>
          <p className="section-sub">{t('act.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={17} />{t('act.add')}</button>
      </div>

      <div className="stat-grid four">
        <div className="card stat-card"><span className="stat-icon tone-dark"><span className="stat-dot" /></span><div><strong>{fmtNum(actions.length, lang)}</strong><small>{t('act.total')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-blue"><span className="stat-dot" /></span><div><strong>{fmtNum(inProgress.length, lang)}</strong><small>{t('act.inProgress')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-green"><span className="stat-dot" /></span><div><strong>{fmtNum(done.length, lang)}</strong><small>{t('act.done')}</small></div></div>
        <div className="card stat-card"><span className="stat-icon tone-red"><span className="stat-dot" /></span><div><strong className={overdue ? 'text-red' : ''}>{fmtNum(overdue, lang)}</strong><small>{t('act.overdue')}</small></div></div>
      </div>

      {actions.length === 0 ? (
        <div className="card action-empty-card">
          <span className="empty-icon"><Flag size={22} /></span>
          <strong>{t('act.empty')}</strong>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setAdding(true)}><Plus size={15} />{t('act.add')}</button>
        </div>
      ) : (
        <div className="kanban">
          {columns.map((col) => (
            <section key={col.status} className="kanban-col">
              <div className="kanban-head">
                <span className="kanban-title"><i style={{ background: col.color }} />{col.label}<em>{fmtNum(col.items.length, lang)}</em></span>
              </div>
              <div className="kanban-body">
                {col.items.length === 0 && <p className="kanban-empty">{t('act.emptyCol')}</p>}
                {col.items.map((a) => {
                  const owner = state.team.find((m) => m.id === a.ownerId);
                  const tp = client.topics.find((x) => x.id === a.topicId);
                  const over = isActionOverdue(a);
                  const days = daysUntil(a.due);
                  return (
                    <article key={a.id} className={`kanban-card ${over ? 'overdue' : ''}`}>
                      <div className="kanban-card-top">
                        <PillarBadge category={a.category} compact />
                        <PriorityBadge priority={a.priority} />
                        {over && <span className="overdue-chip"><Flag size={12} />{t('act.overdueChip')}</span>}
                      </div>
                      <h3>{tv(a.title)}</h3>
                      {tp && <p className="kanban-topic"><CircleDot size={13} />{tv(tp.name)}</p>}
                      <div className="kanban-progress">
                        <div className="kp-head"><span>{t('common.progress')}</span><strong>{fmtPct(actionProgressValue(a), lang)}</strong></div>
                        <ProgressBar value={actionProgressValue(a)} color={col.color} height={6} />
                      </div>
                      <div className="kanban-meta">
                        <span className="member-inline"><Avatar member={owner} size={24} /><span>{owner ? tv(owner.name) : t('act.ownerFallback')}</span></span>
                        <span className={`kanban-due ${over ? 'over' : ''}`}><CalendarDays size={13} />{a.due ? fmtDate(a.due, lang) : t('act.noDue')}</span>
                      </div>
                      <div className="kanban-actions">
                        <button type="button" className="btn btn-ghost btn-xs" onClick={() => setEditing(a)}>{t('common.details')}</button>
                        <button type="button" className={`btn btn-xs ${a.status === 'done' ? 'btn-secondary' : 'btn-primary-soft'}`} onClick={() => moveNext(a)}>
                          {a.status === 'done' ? <CircleDot size={13} /> : <CheckCircle2 size={13} />}
                          {nextLabel(a.status)}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {adding && <ActionModal open clientId={client.id} client={client} onClose={() => setAdding(false)} />}
      {editing && <ActionModal open clientId={client.id} client={client} item={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
