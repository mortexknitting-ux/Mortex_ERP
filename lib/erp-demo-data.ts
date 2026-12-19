export type ErpRow = Record<string, any>;

export const demoDashboard = {
  metrics: {
    activeOrders: 234,
    totalOrders: 234,
    totalProducedKg: 440534.275,
    productionValue: 1545974.93,
    greigeBalanceKg: 373511.03,
    pendingYarnBags: 5221.61,
    availableYarnBags: 2064.4,
    nearComplete: 18,
    reviewCount: 12196,
  },
  recentOrders: [
    { poNo: "3727 OATMEAL 2*1 RIB", buyer: "GREENE", fabricType: "2*1 L/RIB (5)", gsm: 270, fabricRequiredKg: 1290, status: "PENDING", color: "OATMEAL" },
    { poNo: "12114 NAVY RIB", buyer: "TOP IMAGE", fabricType: "2*1 L/RIB (5)", gsm: 270, fabricRequiredKg: 75, status: "PENDING", color: "NAVY" },
    { poNo: "16640 PC", buyer: "ZAHID JEE", fabricType: "3 Fleece (3.5)", gsm: 235, fabricRequiredKg: 23500, status: "IN PROD", color: "SOLID" },
  ],
  recentProduction: [
    { poNo: "360", operator: "KALEEM", machineNo: 16, shift: "Night", kgProduced: 149.5, amount: 598, alert: "ON TRACK" },
    { poNo: "16640 PC", operator: "BASHEER", machineNo: 15, shift: "Night", kgProduced: 152.65, amount: 534.28, alert: "ON TRACK" },
    { poNo: "BURNOUT S/J", operator: "RAMZAN", machineNo: 5, shift: "Night", kgProduced: 227.8, amount: 683.4, alert: "ON TRACK" },
  ],
  yarnShortages: [
    { poNo: "3680 2F", yarnCount: "20/S CVC IB", yarnBrand: "ZAHID JEE", balanceBags: 449.5, status: "NOT YET ISSUED" },
    { poNo: "360", yarnCount: "26/S COT CF", yarnBrand: "NADEEM TEX", balanceBags: 237.89, status: "PARTIAL" },
    { poNo: "16640 PC", yarnCount: "30/S PC 52:48", yarnBrand: "ZAHID JEE", balanceBags: 206.32, status: "PARTIAL" },
  ],
  importMeta: { sourceFile: "REPORTING_MASTER.xlsx", formulaErrors: 12196, sheetCount: 14 },
};

export const demoOrders: ErpRow[] = [
  ...demoDashboard.recentOrders,
  { poNo: "3661 IND", buyer: "TRT", fabricType: "JERSEY (3)", gsm: 140, fabricRequiredKg: 1791, status: "IN PROD", color: "SOLID" },
  { poNo: "290 RIB", buyer: "EXIST", fabricType: "1*1 L/RIB (4)", gsm: 220, fabricRequiredKg: 240, status: "COMPLETE", color: "SOLID" },
  { poNo: "353 RIB IND", buyer: "COLOR TONE", fabricType: "1*1 L/RIB (4)", gsm: 250, fabricRequiredKg: 1127.84, status: "IN PROD", color: "TIE DYE" },
];

export const demoProduction: ErpRow[] = demoDashboard.recentProduction;
export const demoStock = {
  yarn: [
    { yarnCount: "20/S CVC IB", brand: "ZAHID JEE", balanceBags: 449.5, stockKg: 20389.32, status: "LOW" },
    { yarnCount: "30/S PC 52:48", brand: "ZAHID JEE", balanceBags: 206.32, stockKg: 9358.6, status: "AVAILABLE" },
    { yarnCount: "26/S COT CF", brand: "NADEEM TEX", balanceBags: 122.4, stockKg: 5551.1, status: "AVAILABLE" },
  ],
  greige: [
    { poNo: "16640 PC", buyer: "ZAHID JEE", fabricType: "3 Fleece (3.5)", balanceKg: 14572.4, status: "IN GREIGE STOCK", productionPct: 0.62 },
    { poNo: "360", buyer: "NADEEM-MDL", fabricType: "COLORTONE (4)", balanceKg: 15362.25, status: "PARTIAL", productionPct: 0.41 },
    { poNo: "353 RIB IND", buyer: "COLOR TONE", fabricType: "1*1 L/RIB (4)", balanceKg: 1079.7, status: "PARTIAL", productionPct: 1.0 },
  ],
  ledger: [],
};

export const demoWageReport = {
  type: "monthly",
  fromDate: "2026-12-01",
  toDate: "2026-12-15",
  summary: { morningKg: 12663.85, nightKg: 5710, totalKg: 18373.85, amount: 66189.33, daysWorked: 11, entries: 147, avgKgPerDay: 1670.35, missingRateCount: 1 },
  dailyRows: [
    { date: "2026-12-01", morningKg: 1120.2, nightKg: 780.4, totalKg: 1900.6, amount: 6842.16, entries: 17 },
    { date: "2026-12-02", morningKg: 1034.1, nightKg: 912.8, totalKg: 1946.9, amount: 7008.84, entries: 18 },
    { date: "2026-12-03", morningKg: 1184.3, nightKg: 853.5, totalKg: 2037.8, amount: 7336.08, entries: 19 },
  ],
  operatorRows: [
    { operator: "BASHEER", morningKg: 2850, nightKg: 0, totalKg: 2850, amount: 10260, daysWorked: 11 },
    { operator: "RAMZAN", morningKg: 0, nightKg: 2514.5, totalKg: 2514.5, amount: 9052.2, daysWorked: 10 },
    { operator: "KALEEM", morningKg: 1710.25, nightKg: 390.4, totalKg: 2100.65, amount: 7562.34, daysWorked: 9 },
  ],
  machineRows: [
    { machineNo: 5, morningKg: 1230.2, nightKg: 948.4, totalKg: 2178.6, amount: 7842.96 },
    { machineNo: 15, morningKg: 1040.1, nightKg: 811.6, totalKg: 1851.7, amount: 6666.12 },
    { machineNo: 16, morningKg: 990.2, nightKg: 740.9, totalKg: 1731.1, amount: 6231.96 },
  ],
};
