import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, CalendarDays, ClipboardCheck, Database, FileText, LayoutDashboard, ListChecks, Pencil, Shield, Target, Users,
} from 'lucide-react';
import { useApp } from '../context';
import { frameworkById } from '../data/content';
import {
  daysUntil, gapCoverage, isActionOverdue, isMaterial, openActions, readiness,
} from '../lib/esg';
import { fmtNum, fmtPct } from '../lib/format';
import { BackArrow, Ring, StageBadge, industryIcons, industryTone } from '../components/ui';
import ClientFormModal from '../components/ClientFormModal';
import OverviewTab from './tabs/OverviewTab';
import MaterialityTab from './tabs/MaterialityTab';
import StakeholdersTab from './tabs/StakeholdersTab';
import GapTab from './tabs/GapTab';
import DataTab from './tabs/DataTab';
import ActionsTab from './tabs/ActionsTab';
import ReportsTab from './tabs/ReportsTab';
import RisksTab from './tabs/RisksTab';

const TABS = ['overview', 'materiality', 'stakeholders', 'gaps', 'data', 'actions', 'risks', 'reports'] as const;
type TabKey = typeof TABS[number];

export default function ClientWorkspace() {
  const { clientId, tab } = useParams();
  const { state, lang, t, tv } = useApp();
  const [editOpen, setEditOpen] = useState(false);

  const activeTab: TabKey = TABS.includes((tab as TabKey) ?? 'overview') ? ((tab as TabKey) ?? 'overview') : 'overview';

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [clientId, activeTab]);

  const client = state.clients.find((c) => c.id === clientId);
  if (!client) return <Navigate to="/clients" replace />;

  const Icon = industryIcons[client.industry];
  const color = industryTone[client.industry];
  const r = readiness(client);
  const lead = state.team.find((m) => m.id === client.leadId);
  const d = daysUntil(client.deadline);
  const matCount = client.topics.filter((tp) => isMaterial(tp, state.threshold)).length;
  const openAct = openActions(client).length;
  const overdue = client.actions.filter(isActionOverdue).length;

  const tabs: { key: TabKey; label: string; icon: typeof LayoutDashboard; badge?: string }[] = [
    { key: 'overview', label: t('tab.overview'), icon: LayoutDashboard },
    { key: 'materiality', label: t('tab.materiality'), icon: Target, badge: fmtNum(matCount, lang) },
    { key: 'stakeholders', label: t('tab.stakeholders'), icon: Users, badge: fmtNum(client.stakeholders.length, lang) },
    { key: 'gaps', label: t('tab.gaps'), icon: ListChecks, badge: fmtPct(gapCoverage(client), lang) },
    { key: 'data', label: t('tab.data'), icon: Database, badge: fmtNum(client.dataRequests.length, lang) },
    { key: 'actions', label: t('tab.actions'), icon: ClipboardCheck, badge: fmtNum(openAct, lang) },
    { key: 'risks', label: t('tab.risks'), icon: AlertTriangle, badge: fmtNum(client.risks.length, lang) },
    { key: 'reports', label: t('tab.reports'), icon: FileText, badge: fmtNum(client.reports.length, lang) },
  ];

  return (
    <div className="page-enter">
      <Link to="/clients" className="back-link"><BackArrow size={16} />{t('workspace.back')}</Link>

      <section className="client-hero">
        <div className="client-hero-main">
          <span className="client-hero-logo" style={{ color }}><Icon size={28} /></span>
          <div className="client-hero-text">
            <div className="client-hero-eyebrow">{t(`industry.${client.industry}`)}</div>
            <h1>{tv(client.name)}</h1>
            <div className="client-hero-chips">
              <StageBadge stage={client.stage} />
              <span className="hero-chip"><CalendarDays size={14} />{d < 0 ? t('common.passDue') : d === 0 ? t('common.dueToday') : t('common.daysLeft', { n: fmtNum(d, lang) })}</span>
              <span className="hero-chip">{t('common.lead')}: {lead ? tv(lead.name) : '—'}</span>
              {client.frameworks.map((fwId) => {
                const f = frameworkById(fwId);
                return f ? <span key={fwId} className="hero-fw">{f.short}</span> : null;
              })}
            </div>
          </div>
        </div>
        <div className="client-hero-side">
          <div className="hero-ring">
            <Ring value={r} size={106} stroke={9} dark label={t('readiness.label')} />
          </div>
          <button type="button" className="btn hero-edit" onClick={() => setEditOpen(true)}><Pencil size={15} />{t('workspace.edit')}</button>
        </div>
      </section>

      <nav className="tabs" aria-label="engagement tabs">
        {tabs.map((tb) => (
          <Link key={tb.key} to={`/clients/${client.id}/${tb.key}`} className={`tab ${activeTab === tb.key ? 'active' : ''}`}>
            <tb.icon size={16} strokeWidth={2} />
            <span>{tb.label}</span>
            {tb.badge !== undefined && <em>{tb.badge}</em>}
            {tb.key === 'actions' && overdue > 0 && <i className="tab-dot" />}
          </Link>
        ))}
      </nav>

      <div key={activeTab} className="tab-enter">
        {activeTab === 'overview' && <OverviewTab client={client} onEditClient={() => setEditOpen(true)} />}
        {activeTab === 'materiality' && <MaterialityTab client={client} />}
        {activeTab === 'stakeholders' && <StakeholdersTab client={client} />}
        {activeTab === 'gaps' && <GapTab client={client} onEditClient={() => setEditOpen(true)} />}
        {activeTab === 'data' && <DataTab client={client} />}
        {activeTab === 'actions' && <ActionsTab client={client} />}
        {activeTab === 'risks' && <RisksTab client={client} />}
        {activeTab === 'reports' && <ReportsTab client={client} />}
      </div>

      <ClientFormModal open={editOpen} onClose={() => setEditOpen(false)} client={client} />
    </div>
  );
}
