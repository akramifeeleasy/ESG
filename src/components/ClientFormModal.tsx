import { useEffect, useState, type FormEvent } from 'react';
import { CalendarDays, Check } from 'lucide-react';
import type { Activity, Client, FrameworkId, IndustryId, Stage } from '../types';
import { useApp } from '../context';
import { frameworkDefs, industryIds, STAGES } from '../data/content';
import { newClientBlank } from '../data/seed';
import { addDaysISO, makeId, normalizeBi } from '../lib/esg';
import { tv } from '../lib/format';
import { Field, Modal } from './ui';

export default function ClientFormModal({
  open, onClose, client, onSaved,
}: {
  open: boolean; onClose: () => void; client?: Client; onSaved?: (id: string) => void;
}) {
  const { state, lang, t, tv: pick, updateState, updateClient, addActivity, toast } = useApp();
  const editing = !!client;

  const [nameFa, setNameFa] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [industry, setIndustry] = useState<IndustryId>('generic');
  const [stage, setStage] = useState<Stage>('scoping');
  const [deadline, setDeadline] = useState(addDaysISO(60));
  const [frameworks, setFrameworks] = useState<FrameworkId[]>(['gri', 'issb']);
  const [leadId, setLeadId] = useState(state.team[0]?.id ?? '');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [description, setDescription] = useState('');
  const [assurance, setAssurance] = useState<'none' | 'limited' | 'reasonable'>('none');
  const [reportingFrequency, setReportingFrequency] = useState<'annual' | 'biennial'>('annual');
  const [labelStatus, setLabelStatus] = useState<'none' | 'applied' | 'awarded'>('none');
  const [labelYear, setLabelYear] = useState('');
  const [awardStatus, setAwardStatus] = useState<'none' | 'nominated' | 'awarded'>('none');
  const [reportScope, setReportScope] = useState('');
  const [accountabilityContact, setAccountabilityContact] = useState('');
  const [accountabilityPhone, setAccountabilityPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; frameworks?: string }>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (client) {
      setNameFa(client.name.fa);
      setNameEn(client.name.en);
      setIndustry(client.industry);
      setStage(client.stage);
      setDeadline(client.deadline);
      setFrameworks([...client.frameworks]);
      setLeadId(client.leadId);
      setContactName(tv(client.contactName, lang));
      setContactEmail(client.contactEmail);
      setDescription(tv(client.description, lang));
      setAssurance(client.assurance ?? 'none');
      setReportingFrequency(client.reportingFrequency ?? 'annual');
      setLabelStatus(client.labelStatus ?? 'none');
      setLabelYear(client.labelYear ? String(client.labelYear) : '');
      setAwardStatus(client.awardStatus ?? 'none');
      setReportScope(tv(client.reportScope, lang));
      setAccountabilityContact(tv(client.accountabilityContact, lang));
      setAccountabilityPhone(client.accountabilityPhone ?? '');
    } else {
      setNameFa('');
      setNameEn('');
      setIndustry('generic');
      setStage('scoping');
      setDeadline(addDaysISO(60));
      setFrameworks(['gri', 'issb']);
      setLeadId(state.team[0]?.id ?? '');
      setContactName('');
      setContactEmail('');
      setDescription('');
      setAssurance('none');
      setReportingFrequency('annual');
      setLabelStatus('none');
      setLabelYear('');
      setAwardStatus('none');
      setReportScope('');
      setAccountabilityContact('');
      setAccountabilityPhone('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, client?.id]);

  const toggleFw = (id: FrameworkId) => {
    setFrameworks((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const name = normalizeBi(nameFa, nameEn);
    const errs: typeof errors = {};
    if (!name.fa) errs.name = t('form.nameError');
    if (frameworks.length === 0) errs.frameworks = t('form.frameworkError');
    setErrors(errs);
    if (errs.name || errs.frameworks) return;

    const orderedFw = frameworkDefs.map((f) => f.id).filter((id) => frameworks.includes(id));
    const safeDeadline = deadline || addDaysISO(60);
    const contact = contactName.trim();

    if (editing && client) {
      const keepContact = contact === tv(client.contactName, lang);
      const keepDesc = description.trim() === tv(client.description, lang);
      updateClient(client.id, (c) => ({
        ...c,
        name,
        industry,
        stage,
        deadline: safeDeadline,
        frameworks: orderedFw,
        leadId,
        contactName: keepContact ? c.contactName : normalizeBi(contact, contact),
        contactEmail: contactEmail.trim(),
        description: keepDesc ? c.description : normalizeBi(description.trim(), description.trim()),
        assurance,
        reportingFrequency,
        labelStatus,
        labelYear: labelYear ? Number(labelYear) : null,
        awardStatus,
        reportScope: normalizeBi(reportScope.trim() || 'دامنه شرکت', reportScope.trim() || 'Company scope'),
        accountabilityContact: normalizeBi(accountabilityContact.trim() || 'رابط گزارش‌دهی', accountabilityContact.trim() || 'Reporting contact'),
        accountabilityPhone: accountabilityPhone.trim(),
      }), { type: 'client_updated' });
      toast(t('form.updatedToast'));
      onSaved?.(client.id);
    } else {
      const created = newClientBlank({
        name, industry, stage, frameworks: orderedFw, leadId,
        contactName: normalizeBi(contact, contact),
        contactEmail: contactEmail.trim(),
        deadline: safeDeadline,
        description: normalizeBi(description.trim(), description.trim()),
        assurance,
        reportingFrequency,
        labelStatus,
        labelYear: labelYear ? Number(labelYear) : null,
        awardStatus,
        reportScope: normalizeBi(reportScope.trim() || 'دامنه شرکت', reportScope.trim() || 'Company scope'),
        accountabilityContact: normalizeBi(accountabilityContact.trim() || 'رابط گزارش‌دهی', accountabilityContact.trim() || 'Reporting contact'),
        accountabilityPhone: accountabilityPhone.trim(),
      });
      const createdEvent: Activity = { id: makeId('ev'), at: new Date().toISOString(), type: 'client_created', clientId: created.id };
      updateState((prev) => ({
        ...prev,
        clients: [created, ...prev.clients],
        activity: [createdEvent, ...prev.activity].slice(0, 80),
      }));
      if (stage !== 'scoping') addActivity({ type: 'client_updated', clientId: created.id });
      toast(t('form.createdToast'));
      onSaved?.(created.id);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? t('form.editTitle') : t('form.newTitle')}
      subtitle={t('form.subtitle')}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button type="submit" form="client-form" className="btn btn-primary">{editing ? t('form.saveEdit') : t('form.save')}</button>
        </>
      )}
    >
      <form id="client-form" onSubmit={submit} noValidate>
        <div className="form-grid">
          <Field label={t('form.nameFa')} error={!nameFa.trim() && !nameEn.trim() ? errors.name : undefined}>
            <input className="input" value={nameFa} onChange={(e) => setNameFa(e.target.value)} placeholder={t('form.nameFaPh')} dir="rtl" />
          </Field>
          <Field label={t('form.nameEn')}>
            <input className="input" value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder={t('form.nameEnPh')} dir="ltr" />
          </Field>
          <p className="field-hint span-2 form-hint-top">{t('form.nameHint')}</p>

          <Field label={t('form.industry')}>
            <select className="input" value={industry} onChange={(e) => setIndustry(e.target.value as IndustryId)}>
              {industryIds.map((id) => <option key={id} value={id}>{t(`industry.${id}`)}</option>)}
            </select>
          </Field>
          <Field label={t('form.stage')}>
            <select className="input" value={stage} onChange={(e) => setStage(e.target.value as Stage)}>
              {STAGES.map((s) => <option key={s} value={s}>{t(`stage.${s}`)}</option>)}
            </select>
          </Field>

          <Field label={t('form.deadline')}>
            <div className="input-with-icon">
              <CalendarDays size={16} />
              <input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </Field>
          <Field label={t('form.lead')}>
            <select className="input" value={leadId} onChange={(e) => setLeadId(e.target.value)}>
              {state.team.map((m) => <option key={m.id} value={m.id}>{tv(m.name, lang)}</option>)}
            </select>
          </Field>

          <div className="field span-2">
            <span className="field-label">{t('form.frameworks')}</span>
            <div className="check-grid">
              {frameworkDefs.map((f) => {
                const checked = frameworks.includes(f.id);
                return (
                  <label key={f.id} className={`check-card ${checked ? 'checked' : ''}`}>
                    <input type="checkbox" checked={checked} onChange={() => toggleFw(f.id)} />
                    <span className="check-box">{checked && <Check size={13} strokeWidth={3} />}</span>
                    <span className="check-text">
                      <strong>{f.short}</strong>
                      <small>{tv(f.name, lang)}</small>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.frameworks ? <span className="field-error">{errors.frameworks}</span> : <span className="field-hint">{t('form.frameworksHint')}</span>}
          </div>

          <Field label={t('form.contactName')}>
            <input className="input" value={contactName} onChange={(e) => setContactName(e.target.value)} />
          </Field>
          <Field label={t('form.contactEmail')}>
            <input className="input" type="email" dir="ltr" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
          </Field>

          <Field label={t('form.description')} className="span-2">
            <textarea className="input textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('form.descriptionPh')} />
          </Field>

          <Field label={t('form.assurance')}>
            <select className="input" value={assurance} onChange={(e) => setAssurance(e.target.value as any)}>
              <option value="none">{t('rep.assurance.none')}</option>
              <option value="limited">{t('rep.assurance.limited')}</option>
              <option value="reasonable">{t('rep.assurance.reasonable')}</option>
            </select>
          </Field>
          <Field label={t('form.reportFreq')}>
            <select className="input" value={reportingFrequency} onChange={(e) => setReportingFrequency(e.target.value as any)}>
              <option value="annual">{t('rep.freq.annual')}</option>
              <option value="biennial">{t('rep.freq.biennial')}</option>
            </select>
          </Field>
          <Field label={t('form.labelStatus')}>
            <select className="input" value={labelStatus} onChange={(e) => setLabelStatus(e.target.value as any)}>
              <option value="none">{t('form.labelNone')}</option>
              <option value="applied">{t('form.labelApplied')}</option>
              <option value="awarded">{t('form.labelAwarded')}</option>
            </select>
          </Field>
          <Field label={t('form.labelYear')}>
            <input className="input" type="number" value={labelYear} onChange={(e) => setLabelYear(e.target.value)} />
          </Field>
          <Field label={t('form.awardStatus')}>
            <select className="input" value={awardStatus} onChange={(e) => setAwardStatus(e.target.value as any)}>
              <option value="none">{t('form.awardNone')}</option>
              <option value="nominated">{t('form.awardNominated')}</option>
              <option value="awarded">{t('form.awardWon')}</option>
            </select>
          </Field>
          <Field label={t('form.reportScope')} className="span-2">
            <input className="input" value={reportScope} onChange={(e) => setReportScope(e.target.value)} />
          </Field>
          <Field label={t('form.accountabilityContact')}>
            <input className="input" value={accountabilityContact} onChange={(e) => setAccountabilityContact(e.target.value)} />
          </Field>
          <Field label={t('form.accountabilityPhone')}>
            <input className="input" dir="ltr" value={accountabilityPhone} onChange={(e) => setAccountabilityPhone(e.target.value)} />
          </Field>
        </div>
      </form>
    </Modal>
  );
}
