import { and, desc, eq, gt, like, or, sql } from "drizzle-orm";
import {
  erpFabricLedger,
  erpGreigeStock,
  erpImportBatches,
  erpMachines,
  erpOrders,
  erpRecipes,
  erpSalarySummary,

  erpProduction,
  erpYarnLedger,
  erpYarnRequirements,
  erpYarnStock,
  users,
} from "../drizzle/schema";
import { getDb } from "./db";

const asNumber = (value: unknown) => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};

const normalize = (value: unknown) => String(value ?? "").trim();

export async function getErpDashboard() {
  const db = await getDb();
  if (!db) return null;

  const [orders, production, greige, yarnRequirements, yarnStock, yarnLedger, recentOrders, recentProduction, shortageRows, importRows] = await Promise.all([
    db.select().from(erpOrders),
    db.select().from(erpProduction),
    db.select().from(erpGreigeStock),
    db.select().from(erpYarnRequirements),
    db.select().from(erpYarnStock),
    db.select().from(erpYarnLedger),
    db.select().from(erpOrders).orderBy(desc(erpOrders.id)).limit(6),
    db.select().from(erpProduction).orderBy(desc(erpProduction.id)).limit(8),
    db.select().from(erpYarnRequirements).where(gt(erpYarnRequirements.balanceBags, "0")).orderBy(desc(erpYarnRequirements.balanceBags)).limit(6),
    db.select().from(erpImportBatches).orderBy(desc(erpImportBatches.id)).limit(1),
  ]);

  const activeOrders = orders.filter((order) => !["COMPLETE", "CLOSED", "DELIVERED"].includes(normalize(order.status).toUpperCase()));
  const totalProducedKg = production.reduce((sum, row) => sum + asNumber(row.kgProduced), 0);
  const productionValue = production.reduce((sum, row) => sum + asNumber(row.amount), 0);
  const greigeBalanceKg = greige.reduce((sum, row) => sum + asNumber(row.balanceKg), 0);
  const pendingYarnBags = yarnRequirements.reduce((sum, row) => sum + Math.max(asNumber(row.balanceBags), 0), 0);
  const availableYarnBags = yarnStock.reduce((sum, row) => sum + Math.max(asNumber(row.balanceBags), 0), 0);
  const productionDates = production.map((row) => row.date ? dayKey(new Date(String(row.date))) : "").filter((value) => value && value !== "Invalid Date").sort();
  const latestOperationalDate = productionDates.at(-1) ?? null;
  const sourceMonth = latestOperationalDate?.slice(0, 7);
  const todayKg = latestOperationalDate ? production.filter((row) => row.date && dayKey(new Date(String(row.date))) === latestOperationalDate).reduce((sum, row) => sum + asNumber(row.kgProduced), 0) : 0;
  const monthKg = sourceMonth ? production.filter((row) => row.date && dayKey(new Date(String(row.date))).startsWith(sourceMonth)).reduce((sum, row) => sum + asNumber(row.kgProduced), 0) : totalProducedKg;
  const issueStats = new Map<string, { bags: number; days: Set<string> }>();
  for (const row of yarnLedger) {
    const direction = normalize(row.direction).toUpperCase();
    if (!direction.includes("ISSUE") && !direction.includes("ISSU")) continue;
    const key = `${normalize(row.yarnCount).toUpperCase()}|${normalize(row.brand).toUpperCase()}`;
    const stats = issueStats.get(key) ?? { bags: 0, days: new Set<string>() };
    stats.bags += Math.max(asNumber(row.bags), 0);
    if (row.date) stats.days.add(dayKey(new Date(String(row.date))));
    issueStats.set(key, stats);
  }
  const estimateAlert = (row: any, balance: number, poNo?: string | null) => {
    const key = `${normalize(row.yarnCount ?? row.yarnCount).toUpperCase()}|${normalize(row.yarnBrand ?? row.brand).toUpperCase()}`;
    const stats = issueStats.get(key);
    const avgDailyIssue = stats && stats.days.size > 0 ? stats.bags / stats.days.size : 0;
    const estimatedDays = Math.max(1, Math.ceil(balance / Math.max(avgDailyIssue, 1)));
    const finishDate = new Date();
    finishDate.setDate(finishDate.getDate() + estimatedDays);
    return {
      yarnCount: row.yarnCount ?? null,
      brand: row.yarnBrand ?? row.brand ?? null,
      poNo: poNo ?? row.poNo ?? null,
      buyer: row.buyer ?? null,
      balanceBags: balance,
      avgDailyIssue: Number(avgDailyIssue.toFixed(2)),
      estimatedDays,
      estimatedFinishDate: finishDate.toISOString().slice(0, 10),
      basis: avgDailyIssue > 0 ? "Based on yarn issue ledger" : "7-day warning estimate; issue rate not available",
    };
  };
  const requirementAlerts = yarnRequirements
    .filter((row) => asNumber(row.balanceBags) > 0 && asNumber(row.balanceBags) <= 10)
    .map((row) => estimateAlert(row, asNumber(row.balanceBags), row.poNo));
  const requirementKeys = new Set(requirementAlerts.map((row) => `${normalize(row.yarnCount).toUpperCase()}|${normalize(row.brand).toUpperCase()}`));
  const stockAlerts = yarnStock
    .filter((row) => asNumber(row.balanceBags) > 0 && asNumber(row.balanceBags) <= 10)
    .filter((row) => !requirementKeys.has(`${normalize(row.yarnCount).toUpperCase()}|${normalize(row.brand).toUpperCase()}`))
    .map((row) => estimateAlert(row, asNumber(row.balanceBags)));
  const yarnAlerts = [...requirementAlerts, ...stockAlerts];
  const yarnFinishingSoon = yarnAlerts.length;
  const reviewCount = production.filter((row) => normalize(row.alert).toUpperCase().includes("REVIEW")).length;
  const nearComplete = greige.filter((row) => {
    const balance = asNumber(row.balanceKg);
    return balance > 0 && balance <= 100;
  }).length;

  return {
    metrics: {
      activeOrders: activeOrders.length,
      totalOrders: orders.length,
      totalProducedKg,
      productionValue,
      greigeBalanceKg,
      pendingYarnBags,
      availableYarnBags,
      todayKg,
      monthKg,
      latestOperationalDate,
      yarnFinishingSoon,
      yarnAlertRows: yarnAlerts,
      nearComplete,
      reviewCount,
    },
    recentOrders,
    recentProduction,
    yarnShortages: shortageRows,
    importMeta: importRows[0] ?? null,
  };
}

export async function listErpOrders(input?: { query?: string; status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const query = normalize(input?.query);
  const status = normalize(input?.status);
  const filters = [];
  if (query) {
    filters.push(or(like(erpOrders.poNo, `%${query}%`), like(erpOrders.buyer, `%${query}%`), like(erpOrders.fabricType, `%${query}%`)));
  }
  if (status && status !== "ALL") filters.push(eq(erpOrders.status, status));
  return db.select().from(erpOrders).where(filters.length ? and(...filters) : undefined).orderBy(desc(erpOrders.id)).limit(150);
}

export async function listErpProduction(input?: { query?: string }) {
  const db = await getDb();
  if (!db) return [];
  const query = normalize(input?.query);
  const filters = query
    ? or(like(erpProduction.poNo, `%${query}%`), like(erpProduction.operator, `%${query}%`), like(erpProduction.fabricType, `%${query}%`))
    : undefined;
  return db.select().from(erpProduction).where(filters).orderBy(desc(erpProduction.id)).limit(150);
}

export async function listErpStock(input?: { query?: string }) {
  const db = await getDb();
  if (!db) return { yarn: [], greige: [], ledger: [] };
  const query = normalize(input?.query);
  const yarnFilters = query ? or(like(erpYarnStock.yarnCount, `%${query}%`), like(erpYarnStock.brand, `%${query}%`)) : undefined;
  const greigeFilters = query ? or(like(erpGreigeStock.poNo, `%${query}%`), like(erpGreigeStock.buyer, `%${query}%`), like(erpGreigeStock.fabricType, `%${query}%`)) : undefined;
  const [yarn, greige, ledger] = await Promise.all([
    db.select().from(erpYarnStock).where(yarnFilters).orderBy(desc(erpYarnStock.id)).limit(120),
    db.select().from(erpGreigeStock).where(greigeFilters).orderBy(desc(erpGreigeStock.id)).limit(120),
    db.select().from(erpFabricLedger).orderBy(desc(erpFabricLedger.id)).limit(100),
  ]);
  return { yarn, greige, ledger };
}

export async function getKnitterBalance() {
  const db = await getDb();
  if (!db) return { rows: [], totals: { yarnIssuedKg: 0, allowedLossKg: 0, fabricReceivedKg: 0, balanceKg: 0 } };
  const [yarnLedger, fabricLedger, production] = await Promise.all([db.select().from(erpYarnLedger), db.select().from(erpFabricLedger), db.select().from(erpProduction)]);
  const grouped = new Map<string, { poNo: string; yarnIssuedKg: number; fabricReceivedKg: number }>();
  for (const row of yarnLedger) {
    const direction = normalize(row.direction).toUpperCase();
    if (!direction.includes("ISSUE") && !direction.includes("ISSU")) continue;
    const poNo = normalize(row.poNo) || "UNASSIGNED";
    const item = grouped.get(poNo) ?? { poNo, yarnIssuedKg: 0, fabricReceivedKg: 0 };
    item.yarnIssuedKg += Math.max(asNumber(row.kg), asNumber(row.bags) * 45.36, 0);
    grouped.set(poNo, item);
  }
  for (const row of fabricLedger) {
    const poNo = normalize(row.poNo) || "UNASSIGNED";
    const item = grouped.get(poNo) ?? { poNo, yarnIssuedKg: 0, fabricReceivedKg: 0 };
    item.fabricReceivedKg += Math.max(asNumber(row.returnedKg), 0);
    grouped.set(poNo, item);
  }
  const receivedByPo = new Set([...grouped.values()].filter((row) => row.fabricReceivedKg > 0).map((row) => row.poNo));
  for (const row of production) {
    const poNo = normalize(row.poNo) || "UNASSIGNED";
    if (receivedByPo.has(poNo)) continue;
    const item = grouped.get(poNo) ?? { poNo, yarnIssuedKg: 0, fabricReceivedKg: 0 };
    item.fabricReceivedKg += Math.max(asNumber(row.kgProduced), 0);
    grouped.set(poNo, item);
  }
  const rows = [...grouped.values()].map((row) => {
    const allowedLossKg = row.yarnIssuedKg * 0.01;
    const expectedFabricKg = Math.max(row.yarnIssuedKg - allowedLossKg, 0);
    const balanceKg = expectedFabricKg - row.fabricReceivedKg;
    return { ...row, allowedLossKg, expectedFabricKg, balanceKg, status: balanceKg > 0 ? "FABRIC PENDING" : "RECEIVED / OVER" };
  }).sort((a, b) => b.balanceKg - a.balanceKg);
  return {
    rows,
    totals: rows.reduce((sum, row) => ({
      yarnIssuedKg: sum.yarnIssuedKg + row.yarnIssuedKg,
      allowedLossKg: sum.allowedLossKg + row.allowedLossKg,
      fabricReceivedKg: sum.fabricReceivedKg + row.fabricReceivedKg,
      balanceKg: sum.balanceKg + row.balanceKg,
    }), { yarnIssuedKg: 0, allowedLossKg: 0, fabricReceivedKg: 0, balanceKg: 0 }),
  };
}

export async function getErpSummaryReadiness() {
  const db = await getDb();
  if (!db) return { connected: false, tables: [] };
  const checks = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(erpOrders),
    db.select({ count: sql<number>`count(*)` }).from(erpProduction),
    db.select({ count: sql<number>`count(*)` }).from(erpYarnStock),
    db.select({ count: sql<number>`count(*)` }).from(erpGreigeStock),
  ]);
  return {
    connected: true,
    tables: [
      { name: "Orders", rows: asNumber(checks[0][0]?.count) },
      { name: "Production", rows: asNumber(checks[1][0]?.count) },
      { name: "Yarn stock", rows: asNumber(checks[2][0]?.count) },
      { name: "Greige stock", rows: asNumber(checks[3][0]?.count) },
    ],
  };
}

type WageReportType = "daily" | "weekly" | "mid-monthly" | "monthly";

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function dateOnly(value: string | undefined) {
  const parsed = value ? new Date(`${value}T12:00:00Z`) : new Date();
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

function reportRange(type: WageReportType, anchor: Date) {
  const start = new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), anchor.getUTCDate()));
  const end = new Date(start);
  if (type === "weekly") {
    const mondayOffset = (start.getUTCDay() + 6) % 7;
    start.setUTCDate(start.getUTCDate() - mondayOffset);
    end.setUTCDate(start.getUTCDate() + 6);
  } else if (type === "mid-monthly") {
    if (start.getUTCDate() <= 15) {
      start.setUTCDate(1);
      end.setUTCDate(15);
    } else {
      start.setUTCDate(16);
      end.setUTCMonth(end.getUTCMonth() + 1, 0);
    }
  } else if (type === "monthly") {
    start.setUTCDate(1);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
  }
  return { start, end };
}

export async function getWageReport(input: { type: WageReportType; anchorDate?: string }) {
  const db = await getDb();
  if (!db) return null;
  const anchor = dateOnly(input.anchorDate);
  const { start, end } = reportRange(input.type, anchor);
  const production = await db.select().from(erpProduction);
  const rows = production.filter((row) => {
    if (!row.date) return false;
    const date = new Date(String(row.date));
    if (Number.isNaN(date.getTime())) return false;
    const key = dayKey(date);
    return key >= dayKey(start) && key <= dayKey(end);
  });

  const daily = new Map<string, { date: string; morningKg: number; nightKg: number; totalKg: number; amount: number; entries: number }>();
  const operators = new Map<string, { operator: string; morningKg: number; nightKg: number; totalKg: number; amount: number; days: Set<string> }>();
  const machines = new Map<number, { machineNo: number; morningKg: number; nightKg: number; totalKg: number; amount: number }>();
  let missingRateCount = 0;

  for (const row of rows) {
    const date = new Date(String(row.date));
    const dateKeyValue = dayKey(date);
    const produced = asNumber(row.kgProduced);
    const amount = asNumber(row.amount);
    const shift = normalize(row.shift).toLowerCase();
    const day = daily.get(dateKeyValue) ?? { date: dateKeyValue, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0, entries: 0 };
    day.totalKg += produced;
    day.amount += amount;
    day.entries += 1;
    if (shift.includes("morning")) day.morningKg += produced;
    if (shift.includes("night")) day.nightKg += produced;
    daily.set(dateKeyValue, day);

    const operatorName = normalize(row.operator) || "Unassigned";
    const operator = operators.get(operatorName) ?? { operator: operatorName, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0, days: new Set<string>() };
    operator.totalKg += produced;
    operator.amount += amount;
    operator.days.add(dateKeyValue);
    if (shift.includes("morning")) operator.morningKg += produced;
    if (shift.includes("night")) operator.nightKg += produced;
    operators.set(operatorName, operator);

    const machineNo = Number(row.machineNo ?? 0);
    if (machineNo > 0) {
      const machine = machines.get(machineNo) ?? { machineNo, morningKg: 0, nightKg: 0, totalKg: 0, amount: 0 };
      machine.totalKg += produced;
      machine.amount += amount;
      if (shift.includes("morning")) machine.morningKg += produced;
      if (shift.includes("night")) machine.nightKg += produced;
      machines.set(machineNo, machine);
    }
    if (!row.rate || !row.amount) missingRateCount += 1;
  }

  const dailyRows = [...daily.values()].sort((a, b) => a.date.localeCompare(b.date));
  const operatorRows = [...operators.values()].map((row) => ({ ...row, daysWorked: row.days.size, days: undefined })).sort((a, b) => b.totalKg - a.totalKg);
  const machineRows = [...machines.values()].sort((a, b) => b.totalKg - a.totalKg);
  const totalKg = rows.reduce((sum, row) => sum + asNumber(row.kgProduced), 0);
  const amount = rows.reduce((sum, row) => sum + asNumber(row.amount), 0);
  return {
    type: input.type,
    fromDate: dayKey(start),
    toDate: dayKey(end),
    summary: {
      morningKg: dailyRows.reduce((sum, row) => sum + row.morningKg, 0),
      nightKg: dailyRows.reduce((sum, row) => sum + row.nightKg, 0),
      totalKg,
      amount,
      daysWorked: dailyRows.length,
      entries: rows.length,
      avgKgPerDay: dailyRows.length ? totalKg / dailyRows.length : 0,
      missingRateCount,
    },
    dailyRows,
    operatorRows,
    machineRows,
  };
}

export async function listErpUsers() {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role, loginMethod: users.loginMethod, lastSignedIn: users.lastSignedIn })
    .from(users)
    .orderBy(desc(users.lastSignedIn))
    .limit(100);
}

// Full dataset for the mobile app's offline cache ("live sync"). Same shape as data/reporting-master.json.
export async function getErpSnapshot() {
  const db = await getDb();
  if (!db) return null;
  const strip = <T extends Record<string, any>>(rows: T[]) => rows.map(({ id, createdAt, updatedAt, ...rest }) => rest);
  const [orders, recipes, yarnStock, yarnRequirements, yarnLedger, production, greigeStock, fabricLedger, machines, salary, batch] = await Promise.all([
    db.select().from(erpOrders), db.select().from(erpRecipes), db.select().from(erpYarnStock), db.select().from(erpYarnRequirements),
    db.select().from(erpYarnLedger), db.select().from(erpProduction), db.select().from(erpGreigeStock), db.select().from(erpFabricLedger),
    db.select().from(erpMachines), db.select().from(erpSalarySummary), db.select().from(erpImportBatches).orderBy(desc(erpImportBatches.id)).limit(1),
  ]);
  return {
    meta: batch[0] ? { sourceFile: batch[0].sourceFile, importedAt: batch[0].importedAt, sheetCount: batch[0].sheetCount, rawCells: batch[0].rawCells, formulaErrors: batch[0].formulaErrors } : {},
    orders: strip(orders), recipes: strip(recipes), yarnStock: strip(yarnStock), yarnRequirements: strip(yarnRequirements), yarnLedger: strip(yarnLedger),
    production: strip(production), greigeStock: strip(greigeStock), fabricLedger: strip(fabricLedger), machines: strip(machines), salary: strip(salary),
  };
}
