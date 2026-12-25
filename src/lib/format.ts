import type { Bi, Lang } from '../types';

export function tv(value: Bi | undefined | null, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.fa || value.en || '';
}

export function fmtNum(n: number, lang: Lang, digits = 0): string {
  const max = Math.max(digits, 0);
  if (lang === 'fa') {
    return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: max, minimumFractionDigits: 0 }).format(n);
  }
  return new Intl.NumberFormat('en-GB', { maximumFractionDigits: max, minimumFractionDigits: 0 }).format(n);
}

export function fmtPct(n: number, lang: Lang): string {
  const v = Math.round(Number.isFinite(n) ? n : 0);
  return lang === 'fa' ? `${fmtNum(v, 'fa')}٪` : `${v}%`;
}

function toDate(iso: string): Date {
  if (!iso) return new Date(NaN);
  return iso.length <= 10 ? new Date(`${iso}T00:00:00`) : new Date(iso);
}

export function fmtDate(iso: string, lang: Lang, withYear = false): string {
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return '—';
  if (lang === 'fa') {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      day: 'numeric',
      month: 'short',
      ...(withYear ? { year: 'numeric' } : {}),
    }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
  }).format(d);
}

export function fmtDateLong(iso: string, lang: Lang): string {
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return '—';
  if (lang === 'fa') {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export function currentDateLong(lang: Lang): string {
  const d = new Date();
  if (lang === 'fa') {
    return new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
  }
  return new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
}

export function timeAgo(iso: string, lang: Lang, t: (key: string, p?: Record<string, string | number>) => string): string {
  const d = toDate(iso);
  const diff = Date.now() - d.getTime();
  if (!Number.isFinite(diff) || diff < 0) return fmtDate(iso, lang);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return t('time.now');
  if (mins < 60) return t('time.minutes', { n: fmtNum(mins, lang) });
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t('time.hours', { n: fmtNum(hours, lang) });
  const days = Math.floor(hours / 24);
  if (days < 30) return t('time.days', { n: fmtNum(days, lang) });
  return fmtDate(iso, lang, true);
}

export function fmtValue(value: string, unit: string, lang: Lang): string {
  if (value === '' || value == null) return '—';
  const asNum = Number(String(value).replace(/,/g, ''));
  if (Number.isFinite(asNum)) {
    const digits = Math.abs(asNum - Math.round(asNum)) > 0.001 ? 1 : 0;
    return `${fmtNum(asNum, lang, digits)}${unit ? ` ${unit}` : ''}`;
  }
  return `${value}${unit ? ` ${unit}` : ''}`;
}
