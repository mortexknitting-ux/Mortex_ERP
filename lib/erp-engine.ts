// Pure, on-device ERP engine. Mirrors server/erp.ts but reads the REPORTING_MASTER dataset
// (bundled snapshot, or the latest live-synced one) instead of querying MySQL.
export type Row = Record<string, any>;
export type ErpDataset = {
  meta: Row;
  orders: Row[];
  recipes: Row[];
  yarnStock: Row[];
  yarnRequirements: Row[];
  yarnLedger: Row[];
  production: Row[];
  greigeStock: Row[];
  fabricLedger: Row[];
  machines: Row[];
  salary: Row[];
  sizeWeights?: Row[];
};

export const emptyDataset = (): ErpDataset => ({ meta: {}, orders: [], recipes: [], yarnStock: [], yarnRequirements: [], yarnLedger: [], production: [], greigeStock: [], fabricLedger: [], machines: [], salary: [] });

const num = (v: unknown) => { const n = Number(v ?? 0); return Number.isFinite(n) ? n : 0; };
const norm = (v: unknown) => String(v ?? "").trim();
const has = (v: unknown, q: string) => norm(v).toLowerCase().includes(q);
const latest = <T,>(rows: T[], limit: number) => rows.slice().reverse().slice(0, limit);
const parseDate = (v: unknown) => { const d = new Date(String(v)); return Number.isNaN(d.getTime()) ? null : d; };
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const rowDay = (v: unknown) => { const d = v ? parseDate(v) : null; return d ? dayKey(d) : ""; };

export function getDashboard(ds: ErpDataset) {
  const { orders, production, greigeStock: greige, yarnRequirements, yarnStock, yarnLedger } = ds;
  const activeOrders = orders.filter((o) => !["COMPLETE", "CLOSED", "DELIVERED"].includes(norm(o.status).toUpperCase()));
  const totalProducedKg = production.reduce((s, r) => s + num(r.kgProduced), 0);
  const productionValue = production.reduce((s, r) => s + num(r.amount), 0);
  const greigeBalanceKg = greige.reduce((s, r) => s + num(r.balanceKg), 0);
  const pendingYarnBags = yarnRequirements.reduce((s, r) => s + Math.max(num(r.balanceBags), 0), 0);
  const availableYarnBags = yarnStock.reduce((s, r) => s + Math.max(num(r.balanceBags), 0), 0);
  const days = production.map((r) => rowDay(r.date)).filter(Boolean).sort();
  const latestOperationalDate = days.at(-1) ?? null;
  const sourceMonth = latestOperationalDate?.slice(0, 7);
  const todayKg = latestOperationalDate ? production.filter((r) => rowDay(r.date) === latestOperationalDate).reduce((s, r) => s + num(r.kgProduced), 0) : 0;
  const monthKg = sourceMonth ? production.filter((r) => rowDay(r.date).startsWith(sourceMonth)).reduce((s, r) => s + num(r.kgProduced), 0) : totalProducedKg;

  const issueStats = new Map<string, { bags: number; days: Set<string> }>();
  for (const row of yarnLedger) {
    if (!norm(row.direction).toUpperCase().includes("ISSU")) continue;
    const key = `${norm(row.yarnCount).toUpperCase()}|${norm(row.brand).toUpperCase()}`;
    const st = issueStats.get(key) ?? { bags: 0, days: new Set<string>() };
    st.bags += Math.max(num(row.bags), 0);
    if (row.date) st.days.add(rowDay(row.date));
    issueStats.set(key, st);
  }
  const estimate = (row: Row, balance: number, poNo?: string | null) => {
    const key = `${norm(row.yarnCount).toUpperCase()}|${norm(row.yarnBrand ?? row.brand).toUpperCase()}`;
    const st = issueStats.get(key);
    const avg = st && st.days.size > 0 ? st.bags / st.days.size : 0;
    const estimatedDays = Math.max(1, Math.ceil(balance / Math.max(avg, 1)));
    const finish = new Date(); finish.setDate(finish.getDate() + estimatedDays);
    return { yarnCount: row.yarnCount ?? null, brand: row.yarnBrand ?? row.brand ?? null, poNo: poNo ?? row.poNo ?? null, buyer: row.buyer ?? null, balanceBags: balance, avgDailyIssue: Number(avg.toFixed(2)), estimatedDays, estimatedFinishDate: finish.toISOString().slice(0, 10), basis: avg > 0 ? "Based on yarn issue ledger" : "7-day warning estimate; issue rate not available" };
  };
  const reqAlerts = yarnRequirements.filter((r) => num(r.balanceBags) > 0 && num(r.balanceBags) <= 10).map((r) => estimate(r, num(r.balanceBags), r.poNo));
  const reqKeys = new Set(reqAlerts.map((r) => `${norm(r.yarnCount).toUpperCase()}|${norm(r.brand).toUpperCase()}`));
  const stockAlerts = yarnStock.filter((r) => num(r.balanceBags) > 0 && num(r.balanceBags) <= 10).filter((r) => !reqKeys.has(`${norm(r.yarnCount).toUpperCase()}|${norm(r.brand).toUpperCase()}`)).map((r) => estimate(r, num(r.balanceBags)));
  const yarnAlertRows = [...reqAlerts, ...stockAlerts];
  const meta = ds.meta ?? {};
  return {
    metrics: {
      activeOrders: activeOrders.length, totalOrders: orders.length, totalProducedKg, productionValue, greigeBalanceKg, pendingYarnBags, availableYarnBags,
      todayKg, monthKg, latestOperationalDate, yarnFinishingSoon: yarnAlertRows.length, yarnAlertRows,
      nearComplete: greige.filter((r) => num(r.balanceKg) > 0 && num(r.balanceKg) <= 100).length,
      reviewCount: production.filter((r) => norm(r.alert).toUpperCase().includes("REVIEW")).length,
    },
    recentOrders: latest(orders, 6),
    recentProduction: latest(production, 8),
    yarnShortages: yarnRequirements.filter((r) => num(r.balanceBags) > 0).sort((a, b) => num(b.balanceBags) - num(a.balanceBags)).slice(0, 6),
    importMeta: { sourceFile: meta.sourceFile ?? "REPORTING_MASTER.xlsx", sheetCount: meta.sheetCount ?? 14, formulaErrors: meta.formulaErrors ?? 0, importedAt: meta.importedAt },
  };
}

export function listOrders(ds: ErpDataset, input?: { query?: string; status?: string }) {
  const q = norm(input?.query).toLowerCase(); const status = norm(input?.status);
  return latest(ds.orders.filter((o) => (!q || has(o.poNo, q) || has(o.buyer, q) || has(o.fabricType, q)) && (!status || status === "ALL" || o.status === status)), 150);
}
export function listProduction(ds: ErpDataset, input?: { query?: string }) {
  const q = norm(input?.query).toLowerCase();
  return latest(ds.production.filter((r) => !q || has(r.poNo, q) || has(r.operator, q) || has(r.fabricType, q)), 150);
}
export function listStock(ds: ErpDataset, input?: { query?: string }) {
  const q = norm(input?.query).toLowerCase();
  return {
    yarn: latest(ds.yarnStock.filter((r) => !q || has(r.yarnCount, q) || has(r.brand, q)), 120),
    greige: latest(ds.greigeStock.filter((r) => !q || has(r.poNo, q) || has(r.buyer, q) || has(r.fabricType, q)), 120),
    ledger: latest(ds.fabricLedger, 100),
  };
}

export function getKnitterBalance(ds: ErpDataset) {
  const grouped = new Map<string, { poNo: string; yarnIssuedKg: number; fabricReceivedKg: number }>();
  const slot = (po: string) => { const i = grouped.get(po) ?? { poNo: po, yarnIssuedKg: 0, fabricReceivedKg: 0 }; grouped.set(po, i); return i; };
  for (const r of ds.yarnLedger) { if (!norm(r.direction).toUpperCase().includes("ISSU")) continue; slot(norm(r.poNo) || "UNASSIGNED").yarnIssuedKg += Math.max(num(r.kg), num(r.bags) * 45.36, 0); }
  for (const r of ds.fabricLedger) slot(norm(r.poNo) || "UNASSIGNED").fabricReceivedKg += Math.max(num(r.returnedKg), 0);
  const received = new Set([...grouped.values()].filter((r) => r.fabricReceivedKg > 0).map((r) => r.poNo));
  for (const r of ds.production) { const po = norm(r.poNo) || "UNASSIGNED"; if (received.has(po)) continue; slot(po).fabricReceivedKg += Math.max(num(r.kgProduced), 0); }
  const rows = [...grouped.values()].map((r) => {
    const allowedLossKg = r.yarnIssuedKg * 0.01; const expectedFabricKg = Math.max(r.yarnIssuedKg - allowedLossKg, 0); const balanceKg = expectedFabricKg - r.fabricReceivedKg;
    return { ...r, allowedLossKg, expectedFabricKg, balanceKg, status: balanceKg > 0 ? "FABRIC PENDING" : "RECEIVED / OVER" };
  }).sort((a, b) => b.balanceKg - a.balanceKg);
  return { rows, totals: rows.reduce((s, r) => ({ yarnIssuedKg: s.yarnIssuedKg + r.yarnIssuedKg, allowedLossKg: s.allowedLossKg + r.allowedLossKg, fabricReceivedKg: s.fabricReceivedKg + r.fabricReceivedKg, balanceKg: s.balanceKg + r.balanceKg }), { yarnIssuedKg: 0, allowedLossKg: 0, fabricReceivedKg: 0, balanceKg: 0 }) };
}

export type WageReportType = "daily" | "weekly" | "mid-monthly" | "monthly";
function reportRange(type: WageReportType, anchor: Date) {
  const start = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), anchor.getUTCDate())); const end = new Date(start);
  if (type === "weekly") { start.setUTCDate(start.getUTCDate() - ((start.getUTCDay() + 6) % 7)); end.setTime(start.getTime()); end.setUTCDate(start.getUTCDate() + 6); }
  else if (type === "mid-monthly") { if (start.getUTCDate() <= 15) { start.setUTCDate(1); end.setUTCDate(15); } else { start.setUTCDate(16); end.setUTCMonth(end.getUTCMonth() + 1, 0); } }
  else if (type === "monthly") { start.setUTCDate(1); end.setUTCMonth(end.getUTCMonth() + 1, 0); }
  return { start, end };
}
export function getWageReport(ds: ErpDataset, input: { type: WageReportType; anchorDate?: string }) {
  const parsed = input.anchorDate ? new Date(`${input.anchorDate}T12:00:00Z`) : new Date();
  const { start, end } = reportRange(input.type, Number.isNaN(parsed.getTime()) ? new Date() : parsed);
  const from = dayKey(start), to = dayKey(end);
  const rows = ds.production.filter((r) => { const k = rowDay(r.date); return k && k >= from && k <= to; });
  const daily = new Map<string, Row>(), ops = new Map<string, Row>(), macs = new Map<number, Row>(); let missingRateCount = 0;
  for (const r of rows) {
    const k = rowDay(r.date), kg = num(r.kgProduced), amt = num(r.amount), shift = norm(r.shift).toLowerCase();
    const add = (o: Row) => { o.totalKg += kg; o.amount += amt; if (shift.includes("morning")) o.morningKg += kg; if (shift.includes("night")) o.nightKg += kg; };
    const d = daily.get(k) ?? { date: k, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0, entries: 0 }; add(d); d.entries += 1; daily.set(k, d);
    const name = norm(r.operator) || "Unassigned";
    const o = ops.get(name) ?? { operator: name, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0, days: new Set<string>() }; add(o); o.days.add(k); ops.set(name, o);
    const mn = Number(r.machineNo ?? 0);
    if (mn > 0) { const m = macs.get(mn) ?? { machineNo: mn, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0 }; add(m); macs.set(mn, m); }
    if (!r.rate || !r.amount) missingRateCount += 1;
  }
  const dailyRows = [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
  const totalKg = rows.reduce((s, r) => s + num(r.kgProduced), 0);
  return {
    type: input.type, fromDate: from, toDate: to,
    summary: { morningKg: dailyRows.reduce((s, r) => s + r.morningKg, 0), nightKg: dailyRows.reduce((s, r) => s + r.nightKg, 0), totalKg, amount: rows.reduce((s, r) => s + num(r.amount), 0), daysWorked: dailyRows.length, entries: rows.length, avgKgPerDay: dailyRows.length ? totalKg / dailyRows.length : 0, missingRateCount },
    dailyRows,
    operatorRows: [...ops.values()].map((r) => ({ ...r, daysWorked: r.days.size, days: undefined })).sort((a: Row, b: Row) => b.totalKg - a.totalKg),
    machineRows: [...macs.values()].sort((a, b) => b.totalKg - a.totalKg),
  };
}
