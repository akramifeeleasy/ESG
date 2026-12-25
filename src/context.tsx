import { createContext, useContext } from 'react';
import type { AppState, Bi, Client, Lang } from './types';

export type TFn = (key: string, params?: Record<string, string | number>) => string;

export interface AppContextValue {
  state: AppState;
  lang: Lang;
  t: TFn;
  tv: (b: Bi | undefined | null) => string;
  setLang: (lang: Lang) => void;
  updateState: (fn: (prev: AppState) => AppState) => void;
  updateClient: (id: string, fn: (c: Client) => Client, activity?: { type: string; entityId?: string; value?: string | number }) => void;
  addActivity: (a: { type: string; clientId?: string; entityId?: string; value?: string | number }) => void;
  toast: (msg: string) => void;
}

export const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppContext');
  return ctx;
}
