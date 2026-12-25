import type {
  Action, ActionStatus, Activity, AppState, Bi, Client, DataRequest, DataStatus, FrameworkId, GapStatus,
  Lang, ReportType, Stage, Topic, TopicStatus,
} from '../types';
import { frameworkById, frameworkDefs, FRAMEWORK_IDS, STAGES, actionStatusLabel, dataStatusLabel, stakeholderStatusLabel, stageLabel } from '../data/content';
import { tv } from './format';

export const bi = (fa: string, en: string): Bi => ({ fa, en });

export function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function isoOf(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDaysISO(days: number, base: Date = new Date()): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return isoOf(d);
}

export function todayISO(): string {
  return isoOf(new Date());
}

export function daysUntil(iso: string): number {
  if (!iso) return 0;
  const target = new Date(`${iso.slice(0, 10)}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function blankGap(): Record<FrameworkId, Record<string, GapStatus>> {
  const out = {} as Record<FrameworkId, Record<string, GapStatus>>;
  for (const f of frameworkDefs) {
    out[f.id] = {};
    for (const r of f.requirements) out[f.id][r.id] = 0;
  }
  return out;
}

export function normalizeBi(faRaw: string, enRaw: string): Bi {
  const fa = faRaw.trim();
  const en = enRaw.trim();
  if (fa && en) return { fa, en };
  if (fa) return { fa, en: fa };
  if (en) return { fa: en, en };
  return { fa: '', en: '' };
}

/* ---------------------------- materiality ---------------------------- */

export function topicMax(t: Topic): number {
  return Math.max(t.impact, t.financial);
}

export function materialityKind(t: Topic, threshold: number): 'double' | 'impact' | 'financial' | 'none' {
  const i = t.impact >= threshold;
  const f = t.financial >= threshold;
  if (i && f) return 'double';
  if (i) return 'impact';
  if (f) return 'financial';
  return 'none';
}

export function isMaterial(t: Topic, threshold: number): boolean {
  return materialityKind(t, threshold) !== 'none';
}

export function materialityColor(kind: ReturnType<typeof materialityKind>): string {
  switch (kind) {
    case 'double': return '#b57a22';
    case 'impact': return '#1f8a62';
    case 'financial': return '#3b6fa8';
    default: return '#8a97a0';
  }
}

/* ----------------------------- progress ------------------------------ */

export function materialityProgress(client: Client): number {
  if (!client.topics.length) return 0;
  const done = client.topics.filter((t) => t.status === 'validated').length;
  return (done / client.topics.length) * 100;
}

export function frameworkStats(client: Client, fwId: FrameworkId) {
  const def = frameworkById(fwId);
  const reqs = def?.requirements ?? [];
  let ready = 0;
  let partial = 0;
  let missing = 0;
  let points = 0;
  for (const r of reqs) {
    const s = (client.gap[fwId]?.[r.id] ?? 0) as GapStatus;
    if (s === 2) ready++;
    else if (s === 1) partial++;
    else missing++;
    points += s;
  }
  const total = reqs.length;
  return { total, ready, partial, missing, coverage: total ? (points / (total * 2)) * 100 : 0 };
}

export function gapCoverage(client: Client): number {
  if (!client.frameworks.length) return 0;
  const total = client.frameworks.reduce((acc, fw) => {
    const s = frameworkStats(client, fw);
    return { cov: acc.cov + s.coverage, n: acc.n + 1 };
  }, { cov: 0, n: 0 });
  return total.n ? total.cov / total.n : 0;
}

export function gapCounts(client: Client) {
  return client.frameworks.reduce(
    (acc, fw) => {
      const s = frameworkStats(client, fw);
      return { ready: acc.ready + s.ready, partial: acc.partial + s.partial, missing: acc.missing + s.missing };
    },
    { ready: 0, partial: 0, missing: 0 }
  );
}

export function dataWeight(status: DataStatus): number {
  switch (status) {
    case 'validated': return 1;
    case 'submitted': return 0.7;
    case 'in_progress': return 0.3;
    default: return 0;
  }
}

export function dataProgress(client: Client): number {
  if (!client.dataRequests.length) return 0;
  return (client.dataRequests.reduce((a, r) => a + dataWeight(r.status), 0) / client.dataRequests.length) * 100;
}

export function evidenceCoverage(client: Client): number {
  if (!client.dataRequests.length) return 0;
  return (client.dataRequests.filter((r) => r.evidence).length / client.dataRequests.length) * 100;
}

export function actionProgressValue(a: Action): number {
  if (a.status === 'done') return 100;
  if (a.status === 'planned') return 0;
  return clamp(a.progress, 0, 100);
}

export function actionsProgress(client: Client): number {
  if (!client.actions.length) return 0;
  return client.actions.reduce((acc, a) => acc + actionProgressValue(a), 0) / client.actions.length;
}

export function isActionOverdue(a: Action): boolean {
  return a.status !== 'done' && !!a.due && daysUntil(a.due) < 0;
}

export function openActions(client: Client): Action[] {
  return client.actions.filter((a) => a.status !== 'done');
}

export function readinessBreakdown(client: Client) {
  return [
    { key: 'mat', labelKey: 'dim.mat', value: materialityProgress(client), weight: 30 },
    { key: 'gap', labelKey: 'dim.gap', value: gapCoverage(client), weight: 25 },
    { key: 'data', labelKey: 'dim.data', value: dataProgress(client), weight: 30 },
    { key: 'actions', labelKey: 'dim.actions', value: actionsProgress(client), weight: 15 },
  ];
}

export function readiness(client: Client): number {
  return readinessBreakdown(client).reduce((acc, d) => acc + d.value * (d.weight / 100), 0);
}

export function portfolioAvgReadiness(clients: Client[]): number {
  if (!clients.length) return 0;
  return clients.reduce((a, c) => a + readiness(c), 0) / clients.length;
}

/* ------------------------------ lookups ------------------------------ */

export function findTopic(client: Client | undefined, id?: string): Topic | undefined {
  return client?.topics.find((t) => t.id === id);
}
export function findData(client: Client | undefined, id?: string): DataRequest | undefined {
  return client?.dataRequests.find((r) => r.id === id);
}
export function findAction(client: Client | undefined, id?: string): Action | undefined {
  return client?.actions.find((a) => a.id === id);
}

export function nextStage(stage: Stage): Stage {
  const i = STAGES.indexOf(stage);
  return STAGES[Math.min(STAGES.length - 1, i + 1)];
}

/* ----------------------------- activity ------------------------------ */

type TFn = (key: string, params?: Record<string, string | number>) => string;

export function activityText(ev: Activity, state: AppState, lang: Lang, t: TFn): string {
  const client = state.clients.find((c) => c.id === ev.clientId);
  const clientName = client ? tv(client.name, lang) : '—';
  const entityName = () => {
    if (!client) return '—';
    if (ev.type.startsWith('topic')) { const x = client.topics.find((i) => i.id === ev.entityId); return x ? tv(x.name, lang) : '—'; }
    if (ev.type.startsWith('data')) { const x = client.dataRequests.find((i) => i.id === ev.entityId); return x ? tv(x.title, lang) : '—'; }
    if (ev.type.startsWith('action')) { const x = client.actions.find((i) => i.id === ev.entityId); return x ? tv(x.title, lang) : '—'; }
    if (ev.type.startsWith('stakeholder')) { const x = client.stakeholders.find((i) => i.id === ev.entityId); return x ? tv(x.name, lang) : '—'; }
    return '—';
  };
  switch (ev.type) {
    case 'client_created':
      return t('activity.client_created', { client: clientName });
    case 'client_updated':
      return t('activity.client_updated', { client: clientName });
    case 'topic_updated':
      return t('activity.topic_updated', { client: clientName, entity: entityName() });
    case 'topic_added':
      return t('activity.topic_added', { client: clientName, entity: entityName() });
    case 'gap_updated': {
      const f = frameworkById(String(ev.value));
      return t('activity.gap_updated', { client: clientName, value: f ? tv(f.name, lang) : '' });
    }
    case 'data_added':
      return t('activity.data_added', { client: clientName, entity: entityName() });
    case 'data_status':
      return t('activity.data_status', { client: clientName, entity: entityName(), value: dataStatusLabel(ev.value as DataStatus, lang) });
    case 'data_updated':
      return t('activity.data_updated', { client: clientName, entity: entityName() });
    case 'action_added':
      return t('activity.action_added', { client: clientName, entity: entityName() });
    case 'action_moved':
      return t('activity.action_moved', { client: clientName, entity: entityName(), value: actionStatusLabel(ev.value as ActionStatus, lang) });
    case 'action_updated':
      return t('activity.action_updated', { client: clientName, entity: entityName() });
    case 'stakeholder_added':
      return t('activity.stakeholder_added', { client: clientName, entity: entityName() });
    case 'stakeholder_updated':
      return t('activity.stakeholder_updated', { client: clientName, entity: entityName() });
    case 'stakeholder_status':
      return t('activity.stakeholder_status', { client: clientName, entity: entityName(), value: stakeholderStatusLabel(ev.value as never, lang) });
    case 'report_generated':
      return t('activity.report_generated', { client: clientName, value: t(`rep.type.${ev.value}`) });
    case 'library_applied':
      return t('activity.library_applied', { client: clientName });
    case 'settings_updated':
      return t('activity.settings_updated');
    case 'team_added': {
      const m = state.team.find((x) => x.id === ev.entityId);
      return t('activity.team_added', { value: m ? tv(m.name, lang) : '—' });
    }
    default:
      return '';
  }
}

/* -------------------------- derived helpers -------------------------- */

export function dueMeta(client: Client): { days: number; overdueActions: number; open: number } {
  const open = openActions(client);
  return { days: daysUntil(client.deadline), overdueActions: open.filter(isActionOverdue).length, open: open.length };
}

export function stageSummary(state: AppState): { stage: Stage; count: number }[] {
  return STAGES.map((stage) => ({ stage, count: state.clients.filter((c) => c.stage === stage).length }));
}

export function industryKey(id: string): string {
  return `industry.${id}`;
}

export const REPORT_TYPES: ReportType[] = ['readiness', 'materiality', 'gap', 'actions', 'full'];
export const STAGE_KEYS = STAGES;
export const FW_KEYS = FRAMEWORK_IDS;

export function stageOfIndex(i: number): Stage {
  return STAGES[clamp(i, 0, STAGES.length - 1)];
}

export function topicStatusLabelOf(s: TopicStatus, lang: Lang): string {
  return tStatic(lang, `topicStatus.${s}`);
}

export function tStatic(lang: Lang, key: string): string {
  // small helper for non-React seed code (never used for missing keys)
  void key; void lang;
  return '';
}

export function reportTypeLabel(type: ReportType, lang: Lang, t: TFn): string {
  return t(`rep.type.${type}`);
}

export function stageText(s: Stage, lang: Lang): string {
  return stageLabel(s, lang);
}

export function stakeholderCoverage(client: Client): number {
  if (!client.stakeholders.length) return 0;
  return (client.stakeholders.filter((s) => s.status === 'engaged').length / client.stakeholders.length) * 100;
}

export function highPriorityStakeholders(client: Client): number {
  return client.stakeholders.filter((s) => s.influence >= 4 && s.interest >= 4).length;
}
