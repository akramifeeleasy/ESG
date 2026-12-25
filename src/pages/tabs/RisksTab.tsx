import { useEffect, useState, type FormEvent } from 'react';
import { AlertTriangle, Plus, Shield } from 'lucide-react';
import type { Client, Pillar, Risk, RiskStatus } from '../../types';
import { useApp } from '../../context';
import { pillarColor } from '../../data/content';
import { makeId, normalizeBi } from '../../lib/esg';
import { fmtNum } from '../../lib/format';
import { Avatar, Field, Modal, PillarBadge } from '../../components/ui';

const STATUS_COLOR: Record<RiskStatus, string> = { open: '#c0392b', mitigated: '#c9943e', closed: '#1f8a62' };

function RiskModal({ open, clientId, client, item, onClose }: {
  open: boolean; clientId: string; client: Client; item?: Risk; onClose: () => void;
}) {
  const { state, lang, t, tv, updateClient, toast } = useApp();
  const [titleFa, setTitleFa] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [category, setCategory] = useState<Pillar | 'strategy'>('E');
  const [likelihood, setLikelihood] = useState(3);
  const [impact, setImpact] = useState(3);
  const [ownerId, setOwnerId] = useState(client.leadId);
  const [status, setStatus] = useState<RiskStatus>('open');
  const [mitFa, setMitFa] = useState('');
  const [mitEn, setMitEn] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (item) {
      setTitleFa(item.title.fa); setTitleEn(item.title.en);
      setCategory(item.category); setLikelihood(item.likelihood); setImpact(item.impact);
      setOwnerId(item.ownerId); setStatus(item.status);
      setMitFa(item.mitigation.fa); setMitEn(item.mitigation.en);
    } else {
      setTitleFa(''); setTitleEn(''); setCategory('E'); setLikelihood(3); setImpact(3);
      setOwnerId(client.leadId); setStatus('open'); setMitFa(''); setMitEn('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, item?.id]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const title = normalizeBi(titleFa, titleEn);
    if (!title.fa) { setError(t('risk.titleRequired')); return; }
    const mitigation = normalizeBi(mitFa, mitEn);
    const payload = { title, category, likelihood, impact, ownerId, status, mitigation };
    if (item) {
      updateClient(clientId, (c) => ({ ...c, risks: c.risks.map((r) => (r.id === item.id ? { ...r, ...payload } : r)) }), { type: 'settings_updated', entityId: item.id });
      toast(t('risk.updatedToast'));
    } else {
      const id = makeId('risk');
      updateClient(clientId, (c) => ({ ...c, risks: [...c.risks, { id, ...payload }] }), { type: 'settings_updated', entityId: id });
      toast(t('risk.addedToast'));
    }
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={item ? t('risk.editTitle') : t('risk.addTitle')} subtitle={t('risk.editSub')} size="lg"
      footer={(<>
        <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
        <button type="submit" form="risk-form" className="btn btn-primary">{item ? t('common.save') : t('risk.saveAdd')}</button>
      </>)}>
      <form id="risk-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('risk.titleField')} className="span-2">
            <div className="bilingual">
              <input className="input" placeholder={t('common.fa')} value={titleFa} onChange={(e) => setTitleFa(e.target.value)} />
              <input className="input" placeholder={t('common.en')} value={titleEn} onChange={(e) => setTitleEn(e.target.value)} dir="ltr" />
            </div>
          </Field>
          <Field label={t('common.category')}>
            <select className="input" value={category} onChange={(e) => setCategory(e.target.value as Pillar | 'strategy')}>
              <option value="E">{t('pillar.E')}</option>
              <option value="S">{t('pillar.S')}</option>
              <option value="G">{t('pillar.G')}</option>
              <option value="strategy">{t('risk.catStrategy')}</option>
            </select>
          </Field>
          <Field label={t('risk.owner')}>
            <select className="input" value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
              {state.team.map((m) => <option key={m.id} value={m.id}>{tv(m.name)}</option>)}
            </select>
          </Field>
          <Field label={t('risk.likelihood')}>
            <input type="number" min={1} max={5} className="input" value={likelihood} onChange={(e) => setLikelihood(Number(e.target.value))} />
          </Field>
          <Field label={t('risk.impact')}>
            <input type="number" min={1} max={5} className="input" value={impact} onChange={(e) => setImpact(Number(e.target.value))} />
          </Field>
          <Field label={t('risk.status')}>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value as RiskStatus)}>
              <option value="open">{t('risk.statusOpen')}</option>
              <option value="mitigated">{t('risk.statusMitigated')}</option>
              <option value="closed">{t('risk.statusClosed')}</option>
            </select>
          </Field>
          <Field label={t('risk.mitigation')} className="span-2">
            <div className="bilingual">
              <textarea className="input" rows={3} placeholder={t('common.fa')} value={mitFa} onChange={(e) => setMitFa(e.target.value)} />
              <textarea className="input" rows={3} placeholder={t('common.en')} value={mitEn} onChange={(e) => setMitEn(e.target.value)} dir="ltr" />
            </div>
          </Field>
        </div>
        {error && <div className="form-error">{error}</div>}
      </form>
    </Modal>
  );
}

export default function RisksTab({ client }: { client: Client }) {
  const { lang, t, tv } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Risk | undefined>();

  const openAdd = () => { setEditing(undefined); setModalOpen(true); };
  const openEdit = (r: Risk) => { setEditing(r); setModalOpen(true); };

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('risk.title')}</h2>
          <p className="section-sub">{t('risk.sub')}</p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={15} />{t('risk.add')}</button>
      </div>

      {client.risks.length === 0 ? (
        <p className="muted-card-text">{t('risk.empty')}</p>
      ) : (
        <div className="risk-list">
          {client.risks.map((r) => {
            return (
              <div key={r.id} className="card risk-card" onClick={() => openEdit(r)} style={{ cursor: 'pointer' }}>
                <div className="risk-card-head">
                  <span className="report-icon sm" style={{ background: `${STATUS_COLOR[r.status]}16`, color: STATUS_COLOR[r.status] }}><AlertTriangle size={17} /></span>
                  <div>
                    <strong>{tv(r.title)}</strong>
                    <small>{r.category === 'strategy' ? t('risk.catStrategy') : t(`pillar.${r.category}`)} · {t('risk.score')}: {fmtNum(r.likelihood * r.impact, lang)}</small>
                  </div>
                  <span className="status-pill" style={{ color: STATUS_COLOR[r.status] }}>{t(`risk.status${r.status.charAt(0).toUpperCase() + r.status.slice(1)}`)}</span>
                </div>
                <div className="risk-card-body">
                  <small>{t('risk.mitigation')}: {tv(r.mitigation) || '—'}</small>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <RiskModal open={modalOpen} clientId={client.id} client={client} item={editing} onClose={() => setModalOpen(false)} />
    </div>
  );
}
