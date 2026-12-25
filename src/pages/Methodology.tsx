import { ArrowUpLeft, Compass, Database, ExternalLink, FileText, Layers, ListChecks, Target, Users } from 'lucide-react';
import { useApp } from '../context';
import { benchmarks, frameworkDefs } from '../data/content';
import { fmtNum } from '../lib/format';

const STEP_ICONS = [Users, Target, ListChecks, Database, FileText];

export default function Methodology() {
  const { lang, t, tv } = useApp();

  return (
    <div className="page-enter">
      <div className="page-head">
        <div>
          <span className="eyebrow">{t('meth.eyebrow')}</span>
          <h1>{t('meth.title')}</h1>
          <p>{t('meth.sub')}</p>
        </div>
      </div>

      <section className="meth-hero">
        <div className="meth-hero-copy">
          <span className="meth-pill"><Compass size={15} /> {t('meth.workflowTitle')}</span>
          <h2>{t('meth.workflowSub')}</h2>
          <div className="meth-steps">
            {[1, 2, 3, 4, 5].map((n, i) => {
              const Icon = STEP_ICONS[i];
              return (
                <div key={n} className="meth-step">
                  <span className="meth-step-num">{fmtNum(n, lang)}</span>
                  <span className="meth-step-icon"><Icon size={18} /></span>
                  <strong>{t(`meth.step${n}.title`)}</strong>
                  <p>{t(`meth.step${n}.desc`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="section-head">
        <div>
          <h2 className="section-title">{t('meth.standardsTitle')}</h2>
          <p className="section-sub">{t('meth.standardsSub')}</p>
        </div>
      </div>
      <div className="std-grid">
        {frameworkDefs.map((f) => (
          <article key={f.id} className="card std-card">
            <div className="std-head">
              <span className="fw-logo" style={{ background: `${f.color}14`, color: f.color }}>{f.short}</span>
              <div>
                <h3>{tv(f.name)}</h3>
                <small>{fmtNum(f.requirements.length, lang)} {lang === 'fa' ? 'الزام در چک‌لیست' : 'checklist requirements'}</small>
              </div>
            </div>
            <p>{tv(f.desc)}</p>
          </article>
        ))}
      </div>
      <p className="inline-hint standards-note">{t('meth.standardsNote')}</p>

      <div className="section-head bench-head">
        <div>
          <span className="eyebrow">{t('meth.benchTitle')}</span>
          <h2 className="section-title">{t('meth.title')}</h2>
          <p className="section-sub">{t('meth.benchSub')}</p>
        </div>
      </div>

      <div className="bench-grid">
        {benchmarks.map((b, i) => (
          <article key={b.id} className="card bench-card">
            <div className="bench-top">
              <span className="bench-num">{fmtNum(i + 1, lang)}</span>
              <span className="bench-region">{tv(b.region)}</span>
            </div>
            <h3>{b.name}</h3>
            <div className="bench-block">
              <span className="bench-label">{t('meth.learned')}</span>
              <p>{tv(b.learned)}</p>
            </div>
            <div className="bench-block">
              <span className="bench-label">{t('meth.adapted')}</span>
              <div className="bench-tags">
                {b.adapted.map((a, idx) => <span key={idx} className="bench-tag">{tv(a)}</span>)}
              </div>
            </div>
            <a href={b.url} target="_blank" rel="noreferrer" className="bench-link">
              {t('meth.source')} <ExternalLink size={14} />
            </a>
          </article>
        ))}
      </div>
      <p className="inline-hint standards-note">{t('meth.benchNote')}</p>

      <div className="principles-grid">
        {[1, 2, 3].map((n) => (
          <div key={n} className="card principle-card">
            <span className="principle-icon"><Layers size={18} /></span>
            <strong>{t(`meth.principle${n}.title`)}</strong>
            <p>{t(`meth.principle${n}.desc`)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
