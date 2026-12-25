import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import type { ActivityType, AppState, Bi, Client, Lang } from './types';
import { dict } from './data/content';
import { seedState, STATE_VERSION, STORAGE_KEY } from './data/seed';
import { AppContext, type AppContextValue, type TFn } from './context';
import { makeId } from './lib/esg';
import { tv as pickBi } from './lib/format';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Clients from './pages/Clients';
import ClientWorkspace from './pages/ClientWorkspace';
import Library from './pages/Library';
import Methodology from './pages/Methodology';
import Settings from './pages/Settings';

function migrateState(parsed: any): AppState | null {
  if (!parsed || !Array.isArray(parsed.clients)) return null;
  if (parsed.version === STATE_VERSION) return parsed as AppState;
  if (parsed.version === 3) {
    const clients = (parsed.clients as any[]).map((c) => ({
      ...c,
      risks: Array.isArray(c.risks) ? c.risks : [],
      assurance: c.assurance ?? 'none',
      reportingFrequency: c.reportingFrequency ?? 'annual',
      accountabilityContact: c.accountabilityContact ?? { fa: 'رابط گزارش‌دهی', en: 'Reporting contact' },
      accountabilityPhone: c.accountabilityPhone ?? '',
      reportScope: c.reportScope ?? { fa: 'دامنه شرکت', en: 'Company scope' },
      labelStatus: c.labelStatus ?? 'none',
      labelYear: c.labelYear ?? null,
      awardStatus: c.awardStatus ?? 'none',
      stakeholders: (c.stakeholders ?? []).map((s: any) => ({ ...s, engagements: Array.isArray(s.engagements) ? s.engagements : [] })),
    }));
    return { ...parsed, version: STATE_VERSION, clients } as AppState;
  }
  return null;
}

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const migrated = migrateState(parsed);
      if (migrated) return migrated;
    }
  } catch {
    /* fall through to seed */
  }
  return seedState();
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitial);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* storage may be unavailable */ }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = state.lang;
    root.dir = state.lang === 'fa' ? 'rtl' : 'ltr';
    document.title = state.lang === 'fa' ? 'مدار ESG | پلتفرم مشاوره پایداری' : 'Madar ESG | Sustainability Advisory Platform';
  }, [state.lang]);

  const lang: Lang = state.lang;

  const t = useCallback<TFn>((key, params) => {
    let text: string = dict[lang][key as keyof (typeof dict)['fa']] ?? key;
    if (params) {
      for (const [k, v] of Object.entries(params)) text = text.replaceAll(`{${k}}`, String(v));
    }
    return text;
  }, [lang]);

  const tv = useCallback((b: Bi | undefined | null) => pickBi(b, lang), [lang]);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  useEffect(() => () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); }, []);

  const setLang = useCallback((next: Lang) => setState((prev) => ({ ...prev, lang: next })), []);

  const updateState = useCallback((fn: (prev: AppState) => AppState) => setState(fn), []);

  const appendActivity = (prev: AppState, a: { type: string; clientId?: string; entityId?: string; value?: string | number }) => {
    const event = { id: makeId('ev'), at: new Date().toISOString(), type: a.type as ActivityType, clientId: a.clientId, entityId: a.entityId, value: a.value };
    return [event, ...prev.activity].slice(0, 80);
  };

  const addActivity = useCallback((a: { type: string; clientId?: string; entityId?: string; value?: string | number }) => {
    setState((prev) => ({ ...prev, activity: appendActivity(prev, a) }));
  }, []);

  const updateClient = useCallback((id: string, fn: (c: Client) => Client, activity?: { type: string; entityId?: string; value?: string | number }) => {
    setState((prev) => {
      const clients = prev.clients.map((c) => (c.id === id ? fn(c) : c));
      return {
        ...prev,
        clients,
        activity: activity ? appendActivity(prev, { ...activity, clientId: id }) : prev.activity,
      };
    });
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    state, lang, t, tv, setLang, updateState, updateClient, addActivity, toast,
  }), [state, lang, t, tv, setLang, updateState, updateClient, addActivity, toast]);

  return (
    <AppContext.Provider value={value}>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/:clientId" element={<ClientWorkspace />} />
            <Route path="/clients/:clientId/:tab" element={<ClientWorkspace />} />
            <Route path="/library" element={<Library />} />
            <Route path="/methodology" element={<Methodology />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </HashRouter>
      {toastMsg && (
        <div className="toast" role="status">
          <CheckCircle2 size={17} />
          <span>{toastMsg}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}
