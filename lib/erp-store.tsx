import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";

import { getApiBaseUrl } from "@/constants/oauth";
import * as E from "./erp-engine";

// Bundled REPORTING_MASTER snapshot: the app works fully offline from this.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const bundled: E.ErpDataset = { ...E.emptyDataset(), ...require("../data/reporting-master.json") };

const SNAPSHOT_KEY = "erp.snapshot.v1";
const OVERLAY_KEY = "erp.overlay.v1";
type Overlay = Partial<Record<keyof E.ErpDataset, E.Row[]>>;
export type SyncState = { mode: "bundled" | "live"; syncing: boolean; lastSync: string | null; error: string | null };

type Ctx = {
  data: E.ErpDataset;
  sync: SyncState;
  refresh: () => Promise<void>;
  addRows: (table: keyof E.ErpDataset, rows: E.Row[]) => Promise<void>;
};
const StoreContext = createContext<Ctx | null>(null);

const merge = (base: E.ErpDataset, overlay: Overlay): E.ErpDataset => {
  const out: any = { ...base };
  for (const [k, rows] of Object.entries(overlay)) if (rows?.length) out[k] = [...(base as any)[k] ?? [], ...rows];
  return out;
};

export function ErpStoreProvider({ children }: { children: ReactNode }) {
  const [base, setBase] = useState<E.ErpDataset>(bundled);
  const [overlay, setOverlay] = useState<Overlay>({});
  const [sync, setSync] = useState<SyncState>({ mode: "bundled", syncing: false, lastSync: null, error: null });
  const busy = useRef(false);

  const refresh = useCallback(async () => {
    if (busy.current) return;
    const apiBase = getApiBaseUrl();
    if (!apiBase) { setSync((s) => ({ ...s, error: "No server address configured — using bundled data" })); return; }
    busy.current = true;
    setSync((s) => ({ ...s, syncing: true, error: null }));
    try {
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 20000);
      const res = await fetch(`${apiBase}/api/erp/snapshot`, { signal: ctrl.signal }); clearTimeout(timer);
      if (!res.ok) throw new Error(`Server returned ${res.status}`);
      const snap = await res.json();
      if (!snap?.production?.length && !snap?.orders?.length) throw new Error("Server snapshot is empty");
      const next: E.ErpDataset = { ...E.emptyDataset(), ...snap };
      setBase(next);
      const lastSync = new Date().toISOString();
      setSync({ mode: "live", syncing: false, lastSync, error: null });
      try { await AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify({ lastSync, data: next })); } catch { /* cache is best-effort */ }
    } catch (e) {
      setSync((s) => ({ ...s, syncing: false, error: e instanceof Error ? (e.name === "AbortError" ? "Server timed out" : e.message) : "Sync failed" }));
    } finally { busy.current = false; }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const [snap, ov] = await Promise.all([AsyncStorage.getItem(SNAPSHOT_KEY), AsyncStorage.getItem(OVERLAY_KEY)]);
        if (ov) setOverlay(JSON.parse(ov));
        if (snap) { const p = JSON.parse(snap); setBase({ ...E.emptyDataset(), ...p.data }); setSync((s) => ({ ...s, mode: "live", lastSync: p.lastSync })); }
      } catch { /* fall back to bundled */ }
      void refresh();
    })();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") void refresh(); });
    return () => sub.remove();
  }, [refresh]);

  const addRows = useCallback(async (table: keyof E.ErpDataset, rows: E.Row[]) => {
    const next = { ...overlay, [table]: [...(overlay[table] ?? []), ...rows] };
    setOverlay(next);
    await AsyncStorage.setItem(OVERLAY_KEY, JSON.stringify(next));
  }, [overlay]);

  const data = useMemo(() => merge(base, overlay), [base, overlay]);
  const value = useMemo(() => ({ data, sync, refresh, addRows }), [data, sync, refresh, addRows]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useErpStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useErpStore must be used inside ErpStoreProvider");
  return ctx;
}

// Drop-in replacements for trpc.erp.*.useQuery: same {data, isFetching, refetch} shape.
const wrap = <T,>(data: T, sync: SyncState, refresh: () => Promise<void>) => ({ data, isFetching: sync.syncing, refetch: refresh });
export function useDashboard() { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.getDashboard(data), [data]), sync, refresh); }
export function useOrders(input?: { query?: string; status?: string }) { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.listOrders(data, input), [data, input?.query, input?.status]), sync, refresh); }
export function useProduction(input?: { query?: string }) { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.listProduction(data, input), [data, input?.query]), sync, refresh); }
export function useStock(input?: { query?: string }) { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.listStock(data, input), [data, input?.query]), sync, refresh); }
export function useKnitterBalance() { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.getKnitterBalance(data), [data]), sync, refresh); }
export function useWagesReport(input: { type: E.WageReportType; anchorDate?: string }) { const { data, sync, refresh } = useErpStore(); return wrap(useMemo(() => E.getWageReport(data, input), [data, input.type, input.anchorDate]), sync, refresh); }
