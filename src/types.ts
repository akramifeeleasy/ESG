export type Lang = 'fa' | 'en';
export interface Bi {
  fa: string;
  en: string;
}
export type Pillar = 'E' | 'S' | 'G';
export type Stage = 'scoping' | 'materiality' | 'gaps' | 'data' | 'actions' | 'reporting';
export type FrameworkId = 'gri' | 'issb' | 'csrd' | 'sasb';
export type IndustryId = 'steel' | 'petro' | 'bank' | 'food' | 'logistics' | 'pharma' | 'generic';
export type TopicStatus = 'draft' | 'validated';
export type StakeholderStatus = 'todo' | 'planned' | 'engaged';
export type DataStatus = 'requested' | 'in_progress' | 'submitted' | 'validated';
export type ActionStatus = 'planned' | 'in_progress' | 'done';
export type Priority = 'low' | 'medium' | 'high';
export type ReportType = 'full' | 'materiality' | 'gap' | 'actions' | 'readiness' | 'sustainability';
export type GapStatus = 0 | 1 | 2;
export type RiskStatus = 'open' | 'mitigated' | 'closed';
export type AssuranceLevel = 'none' | 'limited' | 'reasonable';
export type ReportingFrequency = 'annual' | 'biennial';
export type LabelStatus = 'none' | 'applied' | 'awarded';
export type AwardStatus = 'none' | 'nominated' | 'awarded';

export interface Risk {
  id: string;
  title: Bi;
  category: Pillar | 'strategy';
  likelihood: number;
  impact: number;
  mitigation: Bi;
  ownerId: string;
  status: RiskStatus;
}

export interface EngagementRecord {
  id: string;
  date: string;
  method: Bi;
  summary: Bi;
  nextStep: Bi;
}


export interface TeamMember {
  id: string;
  name: Bi;
  role: Bi;
  color: string;
}

export interface TopicDef {
  id: string;
  name: Bi;
  category: Pillar;
  baseImpact: number;
  baseFinancial: number;
  description: Bi;
}

export interface Topic {
  id: string;
  libraryId: string;
  name: Bi;
  category: Pillar;
  impact: number;
  financial: number;
  status: TopicStatus;
  note: Bi;
}

export interface Stakeholder {
  id: string;
  name: Bi;
  group: Bi;
  influence: number;
  interest: number;
  channel: Bi;
  status: StakeholderStatus;
  engagements: EngagementRecord[];
}

export interface GapReqDef {
  id: string;
  title: Bi;
  hint: Bi;
}

export interface FrameworkDef {
  id: FrameworkId;
  short: string;
  name: Bi;
  color: string;
  desc: Bi;
  requirements: GapReqDef[];
}

export interface DataDef {
  id: string;
  title: Bi;
  category: Pillar;
  unit: string;
  sample: number;
  precision: number;
}

export interface DataRequest {
  id: string;
  libraryId: string;
  title: Bi;
  category: Pillar;
  unit: string;
  ownerId: string;
  status: DataStatus;
  value: string;
  evidence: boolean;
  note: Bi;
}

export interface ActionDef {
  id: string;
  title: Bi;
  category: Pillar;
  priority: Priority;
  description: Bi;
}

export interface Action {
  id: string;
  libraryId?: string;
  title: Bi;
  category: Pillar;
  topicId?: string;
  ownerId: string;
  priority: Priority;
  status: ActionStatus;
  due: string;
  progress: number;
  description: Bi;
}

export interface ReportRecord {
  id: string;
  type: ReportType;
  createdAt: string;
  byId: string;
}

export type ActivityType =
  | 'client_created'
  | 'client_updated'
  | 'topic_updated'
  | 'topic_added'
  | 'gap_updated'
  | 'data_added'
  | 'data_status'
  | 'data_updated'
  | 'action_added'
  | 'action_moved'
  | 'action_updated'
  | 'stakeholder_added'
  | 'stakeholder_updated'
  | 'stakeholder_status'
  | 'report_generated'
  | 'library_applied'
  | 'settings_updated'
  | 'team_added';

export interface Activity {
  id: string;
  at: string;
  type: ActivityType;
  clientId?: string;
  entityId?: string;
  value?: string | number;
}

export interface Client {
  id: string;
  name: Bi;
  industry: IndustryId;
  stage: Stage;
  frameworks: FrameworkId[];
  gap: Record<FrameworkId, Record<string, GapStatus>>;
  leadId: string;
  contactName: Bi;
  contactEmail: string;
  deadline: string;
  description: Bi;
  topics: Topic[];
  stakeholders: Stakeholder[];
  dataRequests: DataRequest[];
  actions: Action[];
  reports: ReportRecord[];
  risks: Risk[];
  assurance: AssuranceLevel;
  reportingFrequency: ReportingFrequency;
  accountabilityContact: Bi;
  accountabilityPhone: string;
  reportScope: Bi;
  labelStatus: LabelStatus;
  labelYear: number | null;
  awardStatus: AwardStatus;
  createdAt: string;
}

export interface AppState {
  version: number;
  lang: Lang;
  threshold: number;
  firmName: Bi;
  team: TeamMember[];
  clients: Client[];
  activity: Activity[];
}
