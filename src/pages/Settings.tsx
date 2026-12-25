import { useEffect, useState, type FormEvent } from 'react';
import { Building2, Gauge, Plus, RefreshCcw, ShieldCheck, Users } from 'lucide-react';
import type { Activity } from '../types';
import { useApp } from '../context';
import { teamColors } from '../data/content';
import { seedState } from '../data/seed';
import { clamp, makeId, normalizeBi } from '../lib/esg';
import { fmtNum } from '../lib/format';
import { Avatar, Field, Modal } from '../components/ui';

export default function Settings() {
  const { state, lang, t, tv, updateState, addActivity, toast } = useApp();

  const [firmFa, setFirmFa] = useState(state.firmName.fa);
  const [firmEn, setFirmEn] = useState(state.firmName.en);
  const [threshold, setThreshold] = useState(state.threshold);

  useEffect(() => { setFirmFa(state.firmName.fa); setFirmEn(state.firmName.en); }, [state.firmName]);
  useEffect(() => { setThreshold(state.threshold); }, [state.threshold]);

  const [memberOpen, setMemberOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mRole, setMRole] = useState('');
  const [mError, setMError] = useState('');

  const saveBrand = () => {
    const name = normalizeBi(firmFa, firmEn);
    if (!name.fa) return;
    updateState((prev) => ({ ...prev, firmName: name }));
    addActivity({ type: 'settings_updated' });
    toast(t('common.save'));
  };

  const saveThreshold = () => {
    updateState((prev) => ({ ...prev, threshold: clamp(Math.round(threshold * 10) / 10, 1, 5) }));
    addActivity({ type: 'settings_updated' });
    toast(t('common.save'));
  };

  const addMember = (e: FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mRole.trim()) { setMError(t('set.memberRequired')); return; }
    const id = makeId('tm');
    const ev: Activity = { id: makeId('ev'), at: new Date().toISOString(), type: 'team_added', entityId: id };
    updateState((prev) => ({
      ...prev,
      team: [...prev.team, {
        id, name: normalizeBi(mName.trim(), mName.trim()), role: normalizeBi(mRole.trim(), mRole.trim()),
        color: teamColors[prev.team.length % teamColors.length],
      }],
      activity: [ev, ...prev.activity].slice(0, 80),
    }));
    toast(t('set.memberAdded'));
    setMName(''); setMRole(''); setMError(''); setMemberOpen(false);
  };

  const resetAll = () => {
    if (!window.confirm(t('set.resetConfirm'))) return;
    updateState(() => seedState());
    toast(t('set.resetToast'));
  };

  return (
    <div className="page-enter">
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('set.eyebrow')}</span>
          <h1>{t('set.title')}</h1>
          <p>{t('set.sub')}</p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Building2 size={18} className="title-icon" />{t('set.firmTitle')}</h2>
              <p className="card-sub">{t('set.firmSub')}</p>
            </div>
          </div>
          <div className="form-grid">
            <Field label={t('set.firmFa')}><input className="input" dir="rtl" value={firmFa} onChange={(e) => setFirmFa(e.target.value)} /></Field>
            <Field label={t('set.firmEn')}><input className="input" dir="ltr" value={firmEn} onChange={(e) => setFirmEn(e.target.value)} /></Field>
          </div>
          <div className="settings-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={saveBrand}>{t('set.saveBrand')}</button>
          </div>
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Gauge size={18} className="title-icon" />{t('set.assessTitle')}</h2>
              <p className="card-sub">{t('set.assessSub')}</p>
            </div>
          </div>
          <div className="threshold-box inline">
            <div className="threshold-head">
              <strong>{t('set.threshold')}</strong>
              <span className="threshold-value">{fmtNum(threshold, lang, 1)} / {fmtNum(5, lang)}</span>
            </div>
            <div className="slider-row">
              <span className="slider-edge">{fmtNum(1, lang)}</span>
              <input type="range" min={1} max={5} step={0.1} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} aria-label={t('set.threshold')} />
              <span className="slider-edge">{fmtNum(5, lang)}</span>
            </div>
            <p className="field-hint">{t('set.thresholdNote')}</p>
          </div>
          <div className="settings-actions">
            <button type="button" className="btn btn-primary btn-sm" onClick={saveThreshold}>{t('set.saveThreshold')}</button>
          </div>
        </section>

        <section className="card settings-team">
          <div className="card-head">
            <div>
              <h2 className="card-title"><Users size={18} className="title-icon" />{t('set.teamTitle')}</h2>
              <p className="card-sub">{t('set.teamSub')}</p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMemberOpen(true)}><Plus size={15} />{t('set.addMember')}</button>
          </div>
          <div className="team-settings-list">
            {state.team.map((m) => {
              const leadCount = state.clients.filter((c) => c.leadId === m.id).length;
              const dataCount = state.clients.reduce((a, c) => a + c.dataRequests.filter((d) => d.ownerId === m.id).length, 0);
              return (
                <div key={m.id} className="team-setting-row">
                  <Avatar member={m} size={40} />
                  <div className="team-setting-main">
                    <strong>{tv(m.name)}</strong>
                    <small>{tv(m.role)}</small>
                  </div>
                  <div className="team-setting-counts">
                    <span>{t('set.memberProjects', { n: fmtNum(leadCount, lang) })}</span>
                    <span>{t('set.memberData', { n: fmtNum(dataCount, lang) })}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card settings-data">
          <div className="card-head">
            <div>
              <h2 className="card-title"><ShieldCheck size={18} className="title-icon" />{t('set.dataTitle')}</h2>
              <p className="card-sub">{t('set.dataSub')}</p>
            </div>
          </div>
          <p className="data-note">{t('set.dataLocalNote')}</p>
          <div className="reset-box">
            <div>
              <strong>{t('set.reset')}</strong>
              <p>{t('set.resetNote')}</p>
            </div>
            <button type="button" className="btn btn-danger-soft btn-sm" onClick={resetAll}><RefreshCcw size={15} />{t('set.reset')}</button>
          </div>
        </section>
      </div>

      <Modal
        open={memberOpen}
        onClose={() => setMemberOpen(false)}
        title={t('set.addMemberTitle')}
        subtitle={t('set.addMemberSub')}
        size="sm"
        footer={(
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setMemberOpen(false)}>{t('common.cancel')}</button>
            <button type="submit" form="member-form" className="btn btn-primary">{t('common.add')}</button>
          </>
        )}
      >
        <form id="member-form" onSubmit={addMember} noValidate>
          <Field label={t('set.memberName')} error={mError || undefined}>
            <input className="input" value={mName} onChange={(e) => setMName(e.target.value)} />
          </Field>
          <Field label={t('set.memberRole')}>
            <input className="input" value={mRole} onChange={(e) => setMRole(e.target.value)} />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
