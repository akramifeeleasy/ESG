import type {
  Action, ActionStatus, Activity, AppState, Bi, Client, DataRequest, DataStatus, FrameworkId, GapStatus,
  IndustryId, ReportRecord, ReportType, Stage, Stakeholder, TeamMember, Topic,
} from '../types';
import { actionLibrary, dataLibrary, DEFAULT_DATA_ORDER, frameworkDefs, stakeholderGroups, teamColors, topicLibrary } from './content';
import { addDaysISO, blankGap, bi, isoOf, makeId } from '../lib/esg';

export const STORAGE_KEY = 'madar-esg-state-v1';
export const STATE_VERSION = 4;
export const DEFAULT_THRESHOLD = 3.5;

/* deterministic pseudo random */
function rnd(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clampScore(n: number): number {
  return Math.round(Math.min(5, Math.max(0.8, n)) * 10) / 10;
}

export function seedTeam(): TeamMember[] {
  return [
    { id: 'tm_sara', name: bi('سارا محمدی', 'Sara Mohammadi'), role: bi('مدیر ارشد پروژه', 'Senior engagement manager'), color: teamColors[0] },
    { id: 'tm_amir', name: bi('امیرحسین رضایی', 'Amirhossein Rezaei'), role: bi('تحلیلگر ارشد پایداری', 'Senior sustainability analyst'), color: teamColors[1] },
    { id: 'tm_negar', name: bi('نگار کریمی', 'Negar Karimi'), role: bi('متخصص داده و کربن', 'Carbon & data specialist'), color: teamColors[2] },
    { id: 'tm_mohammad', name: bi('محمد تهرانی', 'Mohammad Tehrani'), role: bi('مشاور حاکمیت و ریسک', 'Governance & risk advisor'), color: teamColors[3] },
    { id: 'tm_elham', name: bi('الهام صادقی', 'Elham Sadeghi'), role: bi('تحلیلگر اجتماعی و ذی‌نفعان', 'Social & stakeholder analyst'), color: teamColors[4] },
    { id: 'tm_arash', name: bi('آرش نوری', 'Arash Nouri'), role: bi('مدیر کیفیت و گزارش‌دهی', 'Quality & reporting manager'), color: teamColors[5] },
  ];
}

/* ------------------------- industry profiles ------------------------- */

type Profile = Partial<Record<string, number>>; // topicLibrary id -> delta

const industryProfile: Record<IndustryId, Profile> = {
  steel: { t_ghg: 0.2, t_water: 0.15, t_waste: 0.3, t_ohs: 0.3, t_supply: 0.2, t_community: 0.1, t_bio: 0.1 },
  petro: { t_ghg: 0.5, t_water: 0.4, t_waste: 0.1, t_ohs: 0.2, t_community: 0.2, t_ethics: 0.1, t_product: -0.2 },
  bank: { t_cyber: 0.3, t_gov: 0.3, t_ethics: 0.2, t_product: 0.25, t_people: 0.1, t_ghg: -0.8, t_water: -0.8, t_waste: -0.9, t_bio: -0.7, t_ohs: -0.7, t_community: -0.5 },
  food: { t_water: 0.3, t_waste: 0.3, t_ohs: 0.15, t_product: 0.35, t_supply: 0.25, t_ghg: -0.1 },
  logistics: { t_ghg: 0.25, t_ohs: 0.3, t_cyber: 0.1, t_supply: 0.1, t_water: -0.5, t_bio: -0.2 },
  pharma: { t_water: 0.25, t_product: 0.45, t_ethics: 0.2, t_cyber: 0.2, t_ghg: -0.1, t_community: -0.3 },
  generic: {},
};

function makeTopics(seed: number, industry: IndustryId): Topic[] {
  const profile = industryProfile[industry] ?? {};
  return topicLibrary.map((def, i) => {
    const delta = profile[def.id] ?? 0;
    const j1 = (rnd(seed * 7 + i * 3) - 0.5) * 0.3;
    const j2 = (rnd(seed * 11 + i * 5 + 1) - 0.5) * 0.3;
    return {
      id: makeId('top'),
      libraryId: def.id,
      name: def.name,
      category: def.category,
      impact: clampScore(def.baseImpact + delta + j1),
      financial: clampScore(def.baseFinancial + delta * 0.9 + j2),
      status: 'draft',
      note: def.description,
    };
  });
}

const stageValidatedFraction: Record<Stage, number> = {
  scoping: 0,
  materiality: 0.65,
  gaps: 1,
  data: 1,
  actions: 1,
  reporting: 1,
};

function makeStakeholders(seed: number, stage: Stage): Stakeholder[] {
  const ids = ['investors', 'employees', 'customers', 'suppliers', 'regulators', 'community'];
  const engagedCount: Record<Stage, number> = { scoping: 0, materiality: 2, gaps: 3, data: 4, actions: 5, reporting: 6 };
  const channels: Record<string, Bi> = {
    investors: bi('جلسه فصلی کمیته پایداری و گزارش عملکرد', 'Quarterly sustainability committee meeting and performance report'),
    employees: bi('نظرسنجی سالانه و جلسات گفت‌وگوی آزاد', 'Annual survey and open town-hall sessions'),
    customers: bi('نظرسنجی رضایت و کانال رسیدگی به شکایات', 'Satisfaction survey and complaints channel'),
    suppliers: bi('پرسش‌نامه خودارزیابی و بازرسی دوره‌ای', 'Self-assessment questionnaire and periodic audit'),
    regulators: bi('مکاتبات رسمی و گزارش‌های انطباق', 'Formal correspondence and compliance reports'),
    community: bi('جلسات محلی و برنامه مشارکت اجتماعی', 'Local meetings and community engagement programme'),
  };
  return ids.map((gid, i) => {
    const group = stakeholderGroups.find((g) => g.id === gid)!;
    let status: Stakeholder['status'] = i < engagedCount[stage] ? 'engaged' : i === engagedCount[stage] ? 'planned' : 'todo';
    if (stage === 'scoping' && i % 2 === 0) status = 'planned';
    const baseInf: Record<string, number> = { investors: 5, employees: 4, customers: 5, suppliers: 3, regulators: 4, community: 3 };
    const baseInt: Record<string, number> = { investors: 5, employees: 4, customers: 5, suppliers: 4, regulators: 3, community: 3 };
    return {
      id: makeId('st'),
      name: group.name,
      group: group.name,
      influence: Math.min(5, Math.max(1, baseInf[gid] + (rnd(seed + i * 2) > 0.6 ? 1 : rnd(seed + i * 3) < 0.2 ? -1 : 0))),
      interest: Math.min(5, Math.max(1, baseInt[gid] + (rnd(seed + i * 5 + 3) > 0.55 ? 1 : rnd(seed + i * 7) < 0.2 ? -1 : 0))),
      channel: channels[gid],
      status,
      engagements: [],
    };
  });
}

const dataTarget: Record<Stage, number> = { scoping: 0.14, materiality: 0.24, gaps: 0.4, data: 0.58, actions: 0.8, reporting: 0.93 };
const dataCountByStage: Record<Stage, number> = { scoping: 7, materiality: 9, gaps: 10, data: 11, actions: 12, reporting: 13 };

function makeDataRequests(seed: number, stage: Stage, team: TeamMember[], leadId: string): DataRequest[] {
  const ids = DEFAULT_DATA_ORDER.slice(0, dataCountByStage[stage]);
  const targetPoints = dataTarget[stage] * ids.length;
  const weights: { status: DataStatus; w: number }[] = [
    { status: 'validated', w: 1 },
    { status: 'submitted', w: 0.7 },
    { status: 'in_progress', w: 0.3 },
    { status: 'requested', w: 0 },
  ];
  const start = (seed * 3) % ids.length;
  let remaining = targetPoints;
  const statusByPos: DataStatus[] = [];
  for (let k = 0; k < ids.length; k++) {
    const picked = weights.find((x) => x.w <= remaining + 1e-9) ?? weights[weights.length - 1];
    statusByPos.push(picked.status);
    remaining = Math.max(0, remaining - picked.w);
  }
  const defs = ids.map((id) => dataLibrary.find((d) => d.id === id)!);
  return defs.map((def, i) => {
    const status = statusByPos[(i - start + ids.length) % ids.length];
    const factor = 0.7 + rnd(seed * 13 + i * 7) * 0.6;
    const raw = def.sample * factor;
    const value = def.precision > 0 ? raw.toFixed(def.precision) : String(Math.round(raw));
    const ownerPool = [leadId, ...team.filter((m) => m.id !== leadId).slice(0, 5).map((m) => m.id)];
    const ownerId = ownerPool[(i + seed) % ownerPool.length];
    let evidence = false;
    if (status === 'validated') evidence = true;
    else if (status === 'submitted') evidence = rnd(seed + i * 11) > 0.25;
    else if (status === 'in_progress') evidence = rnd(seed + i * 17) > 0.6;
    return {
      id: makeId('dr'),
      libraryId: def.id,
      title: def.title,
      category: def.category,
      unit: def.unit,
      ownerId,
      status,
      value: status === 'requested' ? '' : value,
      evidence,
      note: { fa: '', en: '' },
    };
  });
}

function makeGap(seed: number, stage: Stage, frameworks: FrameworkId[]): Record<FrameworkId, Record<string, GapStatus>> {
  const gap = blankGap();
  const target = { scoping: 0.12, materiality: 0.28, gaps: 0.52, data: 0.7, actions: 0.84, reporting: 0.94 }[stage];
  frameworks.forEach((fwId, fi) => {
    const def = frameworkDefs.find((f) => f.id === fwId)!;
    const n = def.requirements.length;
    let remaining = Math.round(target * 2 * n);
    const start = (seed + fi * 3) % n;
    for (let k = 0; k < n; k++) {
      const req = def.requirements[(k + start) % n];
      if (remaining >= 2) { gap[fwId][req.id] = 2; remaining -= 2; }
      else if (remaining === 1) { gap[fwId][req.id] = 1; remaining = 0; }
      else gap[fwId][req.id] = 0;
    }
  });
  return gap;
}

const actionPattern: Record<Stage, { status: ActionStatus; progress: number; dueOffset: number }[]> = {
  scoping: [],
  materiality: [{ status: 'planned', progress: 0, dueOffset: 30 }],
  gaps: [
    { status: 'done', progress: 100, dueOffset: -18 },
    { status: 'in_progress', progress: 35, dueOffset: 10 },
    { status: 'planned', progress: 0, dueOffset: 30 },
  ],
  data: [
    { status: 'done', progress: 100, dueOffset: -22 },
    { status: 'done', progress: 100, dueOffset: -9 },
    { status: 'in_progress', progress: 50, dueOffset: 9 },
    { status: 'planned', progress: 0, dueOffset: 27 },
  ],
  actions: [
    { status: 'done', progress: 100, dueOffset: -24 },
    { status: 'done', progress: 100, dueOffset: -11 },
    { status: 'in_progress', progress: 65, dueOffset: 6 },
    { status: 'in_progress', progress: 40, dueOffset: -4 },
    { status: 'planned', progress: 0, dueOffset: 25 },
  ],
  reporting: [
    { status: 'done', progress: 100, dueOffset: -30 },
    { status: 'done', progress: 100, dueOffset: -18 },
    { status: 'done', progress: 100, dueOffset: -6 },
    { status: 'in_progress', progress: 80, dueOffset: 5 },
    { status: 'in_progress', progress: 60, dueOffset: 14 },
  ],
};

function makeActions(seed: number, stage: Stage, topics: Topic[], leadId: string, team: TeamMember[]): Action[] {
  const pattern = actionPattern[stage];
  if (!pattern.length) return [];
  const byCat = (cat: 'E' | 'S' | 'G') => {
    const scored = topics.filter((t) => t.category === cat).sort((a, b) => Math.max(b.impact, b.financial) - Math.max(a.impact, a.financial));
    return scored[0];
  };
  const catStrength = (cat: 'E' | 'S' | 'G') => topics.filter((t) => t.category === cat).reduce((a, t) => a + Max(t), 0);
  const cats: ('E' | 'S' | 'G')[] = ['E', 'S', 'G'];
  const order: ('E' | 'S' | 'G')[] = [...cats].sort((a, b) => catStrength(b) - catStrength(a));
  const pools: Record<string, typeof actionLibrary> = {
    E: actionLibrary.filter((a) => a.category === 'E'),
    S: actionLibrary.filter((a) => a.category === 'S'),
    G: actionLibrary.filter((a) => a.category === 'G'),
  };
  const picked: typeof actionLibrary = [];
  const used = new Set<string>();
  let guard = 0;
  while (picked.length < pattern.length && guard < 40) {
    const cat = order[guard % 3];
    const pool = pools[cat];
    const idx = Math.floor((seed + Math.floor(guard / 3) * 2) % pool.length);
    const def = pool.find((p, i) => i === idx && !used.has(p.id)) ?? pool.find((p) => !used.has(p.id));
    if (def) { picked.push(def); used.add(def.id); }
    guard++;
  }
  return pattern.map((p, i) => {
    const def = picked[i];
    const cat = order[i % 3];
    const topic = byCat(def.category) ?? byCat(cat);
    return {
      id: makeId('act'),
      libraryId: def.id,
      title: def.title,
      category: def.category,
      topicId: topic?.id,
      ownerId: i % 2 === 0 ? leadId : team[(seed + i + 1) % team.length].id,
      priority: def.priority,
      status: p.status,
      due: addDaysISO(p.dueOffset),
      progress: p.progress,
      description: def.description,
    };
  });
}

function Max(t: Topic): number {
  return Math.max(t.impact, t.financial);
}

const reportPattern: Record<Stage, ReportType[]> = {
  scoping: [],
  materiality: [],
  gaps: ['readiness'],
  data: ['readiness', 'materiality'],
  actions: ['readiness', 'materiality', 'gap'],
  reporting: ['readiness', 'materiality', 'gap', 'actions', 'full'],
};

function makeReports(seed: number, stage: Stage, leadId: string): ReportRecord[] {
  return reportPattern[stage].map((type, i) => ({
    id: makeId('rep'),
    type,
    createdAt: new Date(Date.now() - (i + 1) * 4 * 86400000 - (seed % 5) * 3600000).toISOString(),
    byId: leadId,
  }));
}

/* --------------------------- seed client maker ----------------------- */

interface SeedSpec {
  id: string;
  nameFa: string;
  nameEn: string;
  industry: IndustryId;
  stage: Stage;
  frameworks: FrameworkId[];
  leadId: string;
  contactFa: string;
  contactEn: string;
  email: string;
  deadlineIn: number;
  createdDaysAgo: number;
  descFa: string;
  descEn: string;
  seed: number;
}

function makeSeedClient(spec: SeedSpec, team: TeamMember[]): Client {
  const topics = makeTopics(spec.seed, spec.industry);
  const validatedFraction = stageValidatedFraction[spec.stage];
  const validatedCount = Math.round(topics.length * validatedFraction);
  const ranked = [...topics].sort((a, b) => Max(b) - Max(a));
  const validatedIds = new Set(ranked.slice(0, validatedCount).map((t) => t.id));
  topics.forEach((t) => { t.status = validatedIds.has(t.id) ? 'validated' : 'draft'; });

  const created = new Date();
  created.setDate(created.getDate() - spec.createdDaysAgo);
  return {
    id: spec.id,
    name: bi(spec.nameFa, spec.nameEn),
    industry: spec.industry,
    stage: spec.stage,
    frameworks: spec.frameworks,
    gap: makeGap(spec.seed, spec.stage, spec.frameworks),
    leadId: spec.leadId,
    contactName: bi(spec.contactFa, spec.contactEn),
    contactEmail: spec.email,
    deadline: addDaysISO(spec.deadlineIn),
    description: bi(spec.descFa, spec.descEn),
    topics,
    stakeholders: makeStakeholders(spec.seed, spec.stage),
    dataRequests: makeDataRequests(spec.seed, spec.stage, team, spec.leadId),
    actions: makeActions(spec.seed, spec.stage, topics, spec.leadId, team),
    reports: makeReports(spec.seed, spec.stage, spec.leadId),
    risks: [],
    assurance: 'none',
    reportingFrequency: 'annual',
    accountabilityContact: bi('رابط گزارش‌دهی', 'Reporting contact'),
    accountabilityPhone: '',
    reportScope: bi('دامنه شرکت (بدون شرکت‌های زیرمجموعه)', 'Company scope (excluding subsidiaries)'),
    labelStatus: 'none',
    labelYear: null,
    awardStatus: 'none',
    createdAt: isoOf(created),
  };
}

export function seedState(): AppState {
  const team = seedTeam();
  const specs: SeedSpec[] = [
    {
      id: 'cl_aria', nameFa: 'فولاد آریا', nameEn: 'Aria Steel', industry: 'steel', stage: 'data',
      frameworks: ['gri', 'issb', 'sasb'], leadId: 'tm_amir', contactFa: 'مهسا رستمی', contactEn: 'Mahsa Rostami',
      email: 'm.rostami@ariasteel.example', deadlineIn: 45, createdDaysAgo: 120, seed: 3,
      descFa: 'آماده‌سازی گروه فولاد آریا برای گزارش‌دهی پایداری و تعیین خط پایه انتشار تا پایان سال مالی.',
      descEn: 'Preparing Aria Steel Group for sustainability reporting and setting the emissions baseline by fiscal year-end.',
    },
    {
      id: 'cl_pars', nameFa: 'پتروشیمی خلیج پارس', nameEn: 'Pars Gulf Petrochemical', industry: 'petro', stage: 'materiality',
      frameworks: ['gri', 'issb', 'sasb'], leadId: 'tm_sara', contactFa: 'رضا امیری', contactEn: 'Reza Amiri',
      email: 'r.amiri@parsgulf.example', deadlineIn: 26, createdDaysAgo: 60, seed: 7,
      descFa: 'ارزیابی مادی‌بودن دوگانه و طراحی مسیر انطباق با انتظارات سرمایه‌گذاران و مشتریان صادراتی.',
      descEn: 'Double materiality assessment and a compliance pathway for investor and export-customer expectations.',
    },
    {
      id: 'cl_sepehr', nameFa: 'بانک سپهر نو', nameEn: 'Sepehr Novin Bank', industry: 'bank', stage: 'gaps',
      frameworks: ['gri', 'issb', 'sasb'], leadId: 'tm_mohammad', contactFa: 'نگین شریفی', contactEn: 'Negin Sharifi',
      email: 'n.sharifi@sepehrnovin.example', deadlineIn: 68, createdDaysAgo: 90, seed: 11,
      descFa: 'ارزیابی شکاف حاکمیت و ریسک سایبری و تدوین نقشه راه گزارش‌دهی پایداری بانک.',
      descEn: 'Governance and cyber risk gap assessment and a sustainability reporting roadmap for the bank.',
    },
    {
      id: 'cl_bahar', nameFa: 'صنایع غذایی بهار', nameEn: 'Bahar Food Industries', industry: 'food', stage: 'actions',
      frameworks: ['csrd', 'gri', 'issb'], leadId: 'tm_negar', contactFa: 'سعید کاظمی', contactEn: 'Saeed Kazemi',
      email: 's.kazemi@baharfood.example', deadlineIn: 14, createdDaysAgo: 150, seed: 17,
      descFa: 'آماده‌سازی برای گزارش‌دهی زنجیره ارزش و انطباق با نیازهای مشتریان اروپایی.',
      descEn: 'Value-chain reporting readiness and alignment with European customer requirements.',
    },
    {
      id: 'cl_logistics', nameFa: 'لجستیک پارس', nameEn: 'Pars Logistics', industry: 'logistics', stage: 'scoping',
      frameworks: ['gri', 'issb'], leadId: 'tm_elham', contactFa: 'حمید مرادی', contactEn: 'Hamid Moradi',
      email: 'h.moradi@parslog.example', deadlineIn: 90, createdDaysAgo: 20, seed: 23,
      descFa: 'تعریف دامنه پروژه، ذی‌نفعان کلیدی و نخستین ارزیابی مادی‌بودن برای شرکت حمل‌ونقل.',
      descEn: 'Defining scope, key stakeholders and a first materiality assessment for the transport company.',
    },
    {
      id: 'cl_hayan', nameFa: 'داروسازی حیان', nameEn: 'Hayan Pharmaceuticals', industry: 'pharma', stage: 'reporting',
      frameworks: ['gri', 'issb', 'sasb'], leadId: 'tm_arash', contactFa: 'لیلا فرهادی', contactEn: 'Leila Farhadi',
      email: 'l.farhadi@hayanpharma.example', deadlineIn: 7, createdDaysAgo: 180, seed: 29,
      descFa: 'نهایی‌سازی گزارش پایداری، بازبینی شواهد و آماده‌سازی بسته تحویل به هیئت‌مدیره.',
      descEn: 'Finalising the sustainability report, reviewing evidence and preparing the board delivery pack.',
    },
  ];

  const clients = specs.map((s) => makeSeedClient(s, team));

  const now = Date.now();
  const ago = (hours: number) => new Date(now - hours * 3600000).toISOString();
  const c = (id: string) => clients.find((x) => x.id === id)!;

  const hayan = c('cl_hayan');
  const bahar = c('cl_bahar');
  const aria = c('cl_aria');
  const pars = c('cl_pars');
  const sepehr = c('cl_sepehr');
  const log = c('cl_logistics');

  const act = (type: Activity['type'], hours: number, clientId?: string, entityId?: string, value?: string | number): Activity => ({
    id: makeId('ev'), at: ago(hours), type, clientId, entityId, value,
  });

  const baharInProgress = bahar.actions.find((a) => a.status === 'in_progress');
  const ariaData = aria.dataRequests.find((d) => d.status === 'validated') ?? aria.dataRequests[0];
  const parsTopic = [...pars.topics].sort((a, b) => Max(b) - Max(a))[0];
  const hayanFull = hayan.reports.find((r) => r.type === 'full') ?? hayan.reports[0];

  const activity: Activity[] = [
    act('report_generated', 2, hayan.id, hayanFull?.id, 'full'),
    act('action_moved', 5, bahar.id, baharInProgress?.id, 'in_progress'),
    act('data_status', 9, aria.id, ariaData?.id, ariaData?.status ?? 'submitted'),
    act('topic_updated', 26, pars.id, parsTopic?.id),
    act('gap_updated', 31, sepehr.id, undefined, 'gri'),
    act('client_updated', 52, aria.id),
    act('client_created', 75, log.id),
    act('stakeholder_added', 98, bahar.id, bahar.stakeholders[0]?.id),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return {
    version: STATE_VERSION,
    lang: 'fa',
    threshold: DEFAULT_THRESHOLD,
    firmName: bi('مشاوران پایداری مدار', 'Madar Sustainability Advisors'),
    team,
    clients,
    activity,
  };
}

/* blank client factory for "new client" */
export function newClientBlank(input: {
  name: Bi;
  industry: IndustryId;
  stage: Stage;
  frameworks: FrameworkId[];
  leadId: string;
  contactName: Bi;
  contactEmail: string;
  deadline: string;
  description: Bi;
  assurance?: 'none' | 'limited' | 'reasonable';
  reportingFrequency?: 'annual' | 'biennial';
  labelStatus?: 'none' | 'applied' | 'awarded';
  labelYear?: number | null;
  awardStatus?: 'none' | 'nominated' | 'awarded';
  reportScope?: Bi;
  accountabilityContact?: Bi;
  accountabilityPhone?: string;
}): Client {
  const topics: Topic[] = topicLibrary.map((def) => ({
    id: makeId('top'),
    libraryId: def.id,
    name: def.name,
    category: def.category,
    impact: def.baseImpact,
    financial: def.baseFinancial,
    status: 'draft',
    note: def.description,
  }));
  const gap = blankGap();
  const defaults = DEFAULT_DATA_ORDER.slice(0, 8).map((id) => dataLibrary.find((d) => d.id === id)!);
  const dataRequests: DataRequest[] = defaults.map((def) => ({
    id: makeId('dr'), libraryId: def.id, title: def.title, category: def.category, unit: def.unit,
    ownerId: input.leadId, status: 'requested', value: '', evidence: false, note: { fa: '', en: '' },
  }));
  const stakeholders: Stakeholder[] = ['investors', 'employees', 'customers', 'suppliers'].map((gid, i) => {
    const g = stakeholderGroups.find((x) => x.id === gid)!;
    return {
      id: makeId('st'), name: g.name, group: g.name,
      influence: [5, 4, 5, 3][i], interest: [5, 4, 5, 4][i],
      channel: bi('تعیین کانال تعامل', 'Engagement channel to be defined'),
      status: 'todo',
      engagements: [],
    };
  });
  return {
    id: makeId('cl'),
    name: input.name,
    industry: input.industry,
    stage: input.stage,
    frameworks: input.frameworks,
    gap,
    leadId: input.leadId,
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    deadline: input.deadline,
    description: input.description,
    topics,
    stakeholders,
    dataRequests,
    actions: [],
    reports: [],
    risks: [],
    assurance: input.assurance ?? 'none',
    reportingFrequency: input.reportingFrequency ?? 'annual',
    accountabilityContact: input.accountabilityContact ?? bi('رابط گزارش‌دهی', 'Reporting contact'),
    accountabilityPhone: input.accountabilityPhone ?? '',
    reportScope: input.reportScope ?? bi('دامنه شرکت (بدون شرکت‌های زیرمجموعه)', 'Company scope (excluding subsidiaries)'),
    labelStatus: input.labelStatus ?? 'none',
    labelYear: input.labelYear ?? null,
    awardStatus: input.awardStatus ?? 'none',
    createdAt: isoOf(new Date()),
  };
}
