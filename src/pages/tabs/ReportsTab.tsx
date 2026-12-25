import { useMemo, useState } from 'react';
import {
  ClipboardCheck, Download, FileText, Gauge, ListChecks, Pencil, Target,
} from 'lucide-react';
import type { Client, ReportRecord, ReportType } from '../../types';
import { useApp } from '../../context';
import { makeId } from '../../lib/esg';
import { fmtDate, timeAgo } from '../../lib/format';
import { ForwardArrow } from '../../components/ui';
import ReportPreview from './ReportPreview';

const REPORT_META: Record<ReportType, { icon: typeof FileText; accent: string }> = {
  full: { icon: FileText, accent: '#164f3d' },
  readiness: { icon: Gauge, accent: '#c9943e' },
  materiality: { icon: Target, accent: '#1f8a62' },
  gap: { icon: ListChecks, accent: '#6b5aa6' },
  actions: { icon: ClipboardCheck, accent: '#3b6fa8' },
  sustainability: { icon: FileText, accent: '#1f6b52' },
};

const ORDER: ReportType[] = ['full', 'readiness', 'materiality', 'gap', 'actions', 'sustainability'];

function downloadClientJson(client: Client) {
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

export default function ReportsTab({ client }: { client: Client }) {
  const { state, lang, t, tv, updateClient, toast } = useApp();
  const [preview, setPreview] = useState<{ type: ReportType; record?: ReportRecord } | null>(null);

  const history = useMemo(
    () => [...client.reports].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [client.reports]
  );

  const generate = (type: ReportType) => {
    const record: ReportRecord = { id: makeId('rep'), type, createdAt: new Date().toISOString(), byId: client.leadId };
    updateClient(client.id, (c) => ({ ...c, reports: [record, ...c.reports] }), { type: 'report_generated', entityId: record.id, value: type });
    toast(t('rep.generatedToast'));
    setPreview({ type, record });
  };

  return (
    <div className="tab-enter">
      <div className="section-head">
        <div>
          <h2 className="section-title">{t('rep.title')}</h2>
          <p className="section-sub">{t('rep.sub')}</p>
        </div>
      </div>

      <p className="inline-hint">{t('rep.liveNote')}</p>

      <div className="report-grid">
        {ORDER.map((type) => {
          const meta = REPORT_META[type];
          const Icon = meta.icon;
          return (
            <section key={type} className={`card report-card ${type === 'full' ? 'featured' : ''}`}>
              <div className="report-card-head">
                <span className="report-icon" style={{ background: `${meta.accent}16`, color: meta.accent }}><Icon size={22} /></span>
                {type === 'full' && <span className="report-badge">{lang === 'fa' ? 'پیشنهاد مدار' : 'Recommended'}</span>}
              </div>
              <h3>{t(`rep.type.${type}`)}</h3>
              <p>{t(`rep.desc.${type}`)}</p>
              <button type="button" className={`btn ${type === 'full' ? 'btn-primary' : 'btn-secondary'} btn-sm`} onClick={() => generate(type)}>
                {t('rep.generate')} <ForwardArrow size={15} />
              </button>
            </section>
          );
        })}
        <section className="card report-card export-card">
          <div className="report-card-head">
            <span className="report-icon" style={{ background: '#eef2f6', color: '#42617f' }}><Download size={22} /></span>
          </div>
          <h3>{t('rep.exportJson')}</h3>
          <p>{t('rep.exportHint')}</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadClientJson(client)}>
            {t('rep.downloadJson')} <ForwardArrow size={15} />
          </button>
        </section>
      </div>

      <section className="card history-card">
        <div className="card-head">
          <div>
            <h2 className="card-title">{t('rep.history')}</h2>
            <p className="card-sub">{client.reports.length} {lang === 'fa' ? 'خروجی ثبت‌شده' : 'recorded outputs'}</p>
          </div>
        </div>
        {history.length === 0 ? (
          <p className="muted-card-text">{t('rep.historyEmpty')}</p>
        ) : (
          <div className="history-list">
            {history.map((rec) => {
              const member = state.team.find((m) => m.id === rec.byId);
              const meta = REPORT_META[rec.type];
              const Icon = meta.icon;
              return (
                <div key={rec.id} className="history-row">
                  <span className="report-icon sm" style={{ background: `${meta.accent}16`, color: meta.accent }}><Icon size={17} /></span>
                  <div className="history-main">
                    <strong>{t(`rep.type.${rec.type}`)}</strong>
                    <small>{fmtDate(rec.createdAt, lang, true)} · {timeAgo(rec.createdAt, lang, t)} · {member ? tv(member.name) : t('rep.by')}</small>
                  </div>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPreview({ type: rec.type, record: rec })}>
                    {t('rep.preview')} <Pencil size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {preview && (
        <ReportPreview
          open
          client={client}
          type={preview.type}
          generatedAt={preview.record?.createdAt}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
