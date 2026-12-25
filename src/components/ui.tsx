import { useEffect, type ReactNode } from 'react';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Boxes, CheckCircle2, Factory, FlaskConical, Landmark, Leaf, Scale,
  Truck, Users, Utensils, X, type LucideIcon,
} from 'lucide-react';
import type { ActionStatus, DataStatus, IndustryId, Pillar, Priority, Stage, StakeholderStatus, TeamMember, TopicStatus } from '../types';
import { dict } from '../data/content';
import { useApp } from '../context';
import { fmtNum, fmtPct, tv } from '../lib/format';

/* ----------------------------- badges -------------------------------- */

export type Tone = 'green' | 'gold' | 'blue' | 'purple' | 'red' | 'gray' | 'teal' | 'dark';

export function Badge({ children, tone = 'gray', dot = false }: { children: ReactNode; tone?: Tone; dot?: boolean }) {
  return (
    <span className={`badge tone-${tone}`}>
      {dot && <span className="badge-dot" />}
      {children}
    </span>
  );
}

const stageTone: Record<Stage, Tone> = {
  scoping: 'gray', materiality: 'gold', gaps: 'purple', data: 'blue', actions: 'green', reporting: 'dark',
};

export function StageBadge({ stage }: { stage: Stage }) {
  const { lang } = useApp();
  return <Badge tone={stageTone[stage]} dot>{tvLabel(`stage.${stage}`, lang)}</Badge>;
}

function tvLabel(key: string, lang: 'fa' | 'en'): string {
  return (dict[lang] as Record<string, string>)[key] ?? key;
}

export function PillarBadge({ category, compact = false }: { category: Pillar; compact?: boolean }) {
  const { lang } = useApp();
  const Icon = category === 'E' ? Leaf : category === 'S' ? Users : Scale;
  const label = lang === 'fa' ? { E: 'محیط‌زیست', S: 'اجتماعی', G: 'حاکمیتی' }[category] : { E: 'Environment', S: 'Social', G: 'Governance' }[category];
  return (
    <span className={`pillar-badge pillar-${category} ${compact ? 'compact' : ''}`} title={label}>
      <Icon size={compact ? 13 : 14} strokeWidth={2.2} />
      {compact ? <span>{category}</span> : <span>{label}</span>}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { lang } = useApp();
  const tone: Record<Priority, Tone> = { low: 'gray', medium: 'gold', high: 'red' };
  const label = lang === 'fa' ? { low: 'کم', medium: 'متوسط', high: 'زیاد' }[priority] : { low: 'Low', medium: 'Medium', high: 'High' }[priority];
  return <Badge tone={tone[priority]}>{label}</Badge>;
}

export function TopicStatusBadge({ status }: { status: TopicStatus }) {
  const { lang } = useApp();
  const label = lang === 'fa' ? (status === 'validated' ? 'اعتبارسنجی‌شده' : 'پیش‌نویس') : status === 'validated' ? 'Validated' : 'Draft';
  return <Badge tone={status === 'validated' ? 'green' : 'gray'} dot>{label}</Badge>;
}

export function DataStatusBadge({ status }: { status: DataStatus }) {
  const { lang } = useApp();
  const tone: Record<DataStatus, Tone> = { requested: 'gray', in_progress: 'blue', submitted: 'gold', validated: 'green' };
  const labels: Record<DataStatus, [string, string]> = {
    requested: ['درخواست‌شده', 'Requested'],
    in_progress: ['در حال تکمیل', 'In progress'],
    submitted: ['ارسال‌شده', 'Submitted'],
    validated: ['تأییدشده', 'Validated'],
  };
  return <Badge tone={tone[status]} dot>{labels[status][lang === 'fa' ? 0 : 1]}</Badge>;
}

export function ActionStatusBadge({ status }: { status: ActionStatus }) {
  const { lang } = useApp();
  const tone: Record<ActionStatus, Tone> = { planned: 'gray', in_progress: 'blue', done: 'green' };
  const labels: Record<ActionStatus, [string, string]> = {
    planned: ['برنامه‌ریزی‌شده', 'Planned'],
    in_progress: ['در حال اجرا', 'In progress'],
    done: ['انجام‌شده', 'Done'],
  };
  return <Badge tone={tone[status]} dot>{labels[status][lang === 'fa' ? 0 : 1]}</Badge>;
}

export function StakeholderStatusBadge({ status }: { status: StakeholderStatus }) {
  const { lang } = useApp();
  const tone: Record<StakeholderStatus, Tone> = { todo: 'gray', planned: 'gold', engaged: 'green' };
  const labels: Record<StakeholderStatus, [string, string]> = {
    todo: ['شروع نشده', 'Not started'],
    planned: ['برنامه تعامل', 'Engagement planned'],
    engaged: ['در حال تعامل', 'Engaged'],
  };
  return <Badge tone={tone[status]} dot>{labels[status][lang === 'fa' ? 0 : 1]}</Badge>;
}

export function MaterialityBadge({ kind }: { kind: 'double' | 'impact' | 'financial' | 'none' }) {
  const { lang } = useApp();
  const tone: Record<typeof kind, Tone> = { double: 'gold', impact: 'green', financial: 'blue', none: 'gray' };
  const labels: Record<typeof kind, [string, string]> = {
    double: ['مادی دوطرفه', 'Double material'],
    impact: ['مادی از منظر تأثیر', 'Impact material'],
    financial: ['مادی از منظر مالی', 'Financial material'],
    none: ['غیرمادی', 'Not material'],
  };
  return <Badge tone={tone[kind]} dot>{labels[kind][lang === 'fa' ? 0 : 1]}</Badge>;
}

/* ----------------------------- avatars ------------------------------- */

export function Avatar({ member, size = 32 }: { member?: TeamMember; size?: number }) {
  const { lang } = useApp();
  if (!member) {
    return <span className="avatar avatar-empty" style={{ width: size, height: size }}>?</span>;
  }
  const name = tv(member.name, lang);
  const initials = name.trim().split(/\s+/).slice(0, 2).map((s) => Array.from(s)[0] ?? '').join('');
  return (
    <span className="avatar" style={{ width: size, height: size, background: member.color, fontSize: Math.max(10, size * 0.36) }} title={name}>
      {initials}
    </span>
  );
}

export function MemberChip({ memberId, size = 26 }: { memberId?: string; size?: number }) {
  const { state, lang } = useApp();
  const member = state.team.find((m) => m.id === memberId);
  return (
    <span className="member-chip">
      <Avatar member={member} size={size} />
      <span>{member ? tv(member.name, lang) : '—'}</span>
    </span>
  );
}

/* ----------------------------- charts -------------------------------- */

export function Ring({
  value, size = 92, stroke = 9, color = '#1f8a62', track = '#ebe6da', label, dark = false, showPct = true,
}: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; label?: string; dark?: boolean; showPct?: boolean;
}) {
  const { lang } = useApp();
  const v = Math.min(100, Math.max(0, value || 0));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const fontSize = size >= 110 ? '1.35rem' : size >= 80 ? '1.05rem' : size >= 60 ? '.82rem' : '.7rem';
  return (
    <div className={`ring ${dark ? 'on-dark' : ''}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? 'rgba(255,255,255,.16)' : track} strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={dark ? '#f2c572' : color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .5s ease' }}
        />
      </svg>
      <div className="ring-label">
        {showPct && <strong style={{ fontSize }}>{fmtPct(v, lang)}</strong>}
        {label && <span>{label}</span>}
      </div>
    </div>
  );
}

export function ProgressBar({ value, color, height = 8 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="bar-track" style={{ height }}>
      <div className="bar-fill" style={{ width: `${Math.min(100, Math.max(0, value || 0))}%`, background: color }} />
    </div>
  );
}

export function Dots({ value, max = 5, color = '#1f8a62' }: { value: number; max?: number; color?: string }) {
  return (
    <span className="dots" aria-label={`${value}/${max}`}>
      {Array.from({ length: max }).map((_, i) => (
        <i key={i} style={{ background: i < value ? color : '#e7e2d6' }} />
      ))}
    </span>
  );
}

/* ----------------------------- modal --------------------------------- */

export function Modal({
  open, onClose, title, subtitle, children, footer, size = 'md',
}: {
  open: boolean; onClose: () => void; title: string; subtitle?: string; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="modal-overlay" onMouseDown={onClose}>
      <div className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}

/* ----------------------------- misc ---------------------------------- */

export function EmptyState({ icon: Icon = AlertTriangle, title, text, action }: { icon?: LucideIcon; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={22} /></div>
      <strong>{title}</strong>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function Field({ label, hint, error, children, className = '' }: { label: string; hint?: string; error?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}

export function BackArrow({ size = 16 }: { size?: number }) {
  const { lang } = useApp();
  return lang === 'fa' ? <ArrowRight size={size} /> : <ArrowLeft size={size} />;
}

export function ForwardArrow({ size = 16 }: { size?: number }) {
  const { lang } = useApp();
  return lang === 'fa' ? <ArrowLeft size={size} /> : <ArrowRight size={size} />;
}

export function CheckLine({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={`check-line ${ok ? 'ok' : ''}`}>
      <CheckCircle2 size={15} /> {children}
    </span>
  );
}

export const industryIcons: Record<IndustryId, LucideIcon> = {
  steel: Factory, petro: Factory, bank: Landmark, food: Utensils, logistics: Truck, pharma: FlaskConical, generic: Boxes,
};

export const industryTone: Record<IndustryId, string> = {
  steel: '#5f6f7a', petro: '#b5632e', bank: '#3b6fa8', food: '#2f9873', logistics: '#267f8f', pharma: '#6b5aa6', generic: '#7a6a55',
};

export function ScoreReadout({ value }: { value: number }) {
  const { lang } = useApp();
  return <span className="score-readout">{fmtNum(value, lang, 1)}</span>;
}

export function InfoNote({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'warn' | 'good' }) {
  return <div className={`info-note note-${tone}`}>{children}</div>;
}
