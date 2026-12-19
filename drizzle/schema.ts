import { decimal, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/** Core user table backing the starter auth flow. */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const erpImportBatches = mysqlTable("erp_import_batches", {
  id: int("id").autoincrement().primaryKey(),
  sourceFile: varchar("sourceFile", { length: 255 }).notNull(),
  importedAt: varchar("importedAt", { length: 40 }).notNull(),
  sheetCount: int("sheetCount").notNull(),
  rawCells: int("rawCells").notNull(),
  formulaErrors: int("formulaErrors").notNull(),
  recordCounts: text("recordCounts").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const erpOrders = mysqlTable("erp_orders", {
  id: int("id").autoincrement().primaryKey(),
  poNo: varchar("poNo", { length: 128 }).notNull(),
  buyer: varchar("buyer", { length: 128 }),
  styleArticle: varchar("styleArticle", { length: 255 }),
  recipeCode: varchar("recipeCode", { length: 255 }),
  fabricType: varchar("fabricType", { length: 128 }),
  gsm: int("gsm"),
  fiber: varchar("fiber", { length: 128 }),
  color: varchar("color", { length: 64 }),
  totalPcs: int("totalPcs"),
  fabricRequiredKg: decimal("fabricRequiredKg", { precision: 14, scale: 2 }),
  yarnBagsRequired: decimal("yarnBagsRequired", { precision: 14, scale: 2 }),
  orderDate: varchar("orderDate", { length: 32 }),
  deliveryDate: varchar("deliveryDate", { length: 32 }),
  status: varchar("status", { length: 64 }).notNull(),
  notes: text("notes"),
});

export const erpRecipes = mysqlTable("erp_recipes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 255 }).notNull(),
  mainBrand: varchar("mainBrand", { length: 128 }),
  rate: decimal("rate", { precision: 12, scale: 2 }),
  fabricType: varchar("fabricType", { length: 128 }),
  gsm: int("gsm"),
  content: varchar("content", { length: 128 }),
  yarns: text("yarns").notNull(),
});

export const erpYarnStock = mysqlTable("erp_yarn_stock", {
  id: int("id").autoincrement().primaryKey(),
  yarnCount: varchar("yarnCount", { length: 128 }),
  brand: varchar("brand", { length: 128 }),
  balanceBags: decimal("balanceBags", { precision: 14, scale: 2 }),
  stockKg: decimal("stockKg", { precision: 14, scale: 2 }),
  receivedBags: decimal("receivedBags", { precision: 14, scale: 2 }),
  issuedBags: decimal("issuedBags", { precision: 14, scale: 2 }),
  status: varchar("status", { length: 64 }),
  contractBags: decimal("contractBags", { precision: 14, scale: 2 }),
  receivedVsContract: decimal("receivedVsContract", { precision: 14, scale: 2 }),
  contractBalance: decimal("contractBalance", { precision: 14, scale: 2 }),
});

export const erpYarnRequirements = mysqlTable("erp_yarn_requirements", {
  id: int("id").autoincrement().primaryKey(),
  poNo: varchar("poNo", { length: 128 }).notNull(),
  slot: varchar("slot", { length: 16 }),
  buyer: varchar("buyer", { length: 128 }),
  fabricType: varchar("fabricType", { length: 128 }),
  yarnCount: varchar("yarnCount", { length: 128 }),
  yarnBrand: varchar("yarnBrand", { length: 128 }),
  yarnPercent: decimal("yarnPercent", { precision: 8, scale: 4 }),
  bagsRequired: decimal("bagsRequired", { precision: 14, scale: 2 }),
  kgRequired: decimal("kgRequired", { precision: 14, scale: 2 }),
  bagsIssued: decimal("bagsIssued", { precision: 14, scale: 2 }),
  balanceBags: decimal("balanceBags", { precision: 14, scale: 2 }),
  status: varchar("status", { length: 128 }),
});

export const erpYarnLedger = mysqlTable("erp_yarn_ledger", {
  id: int("id").autoincrement().primaryKey(),
  transactionUuid: varchar("transactionUuid", { length: 64 }),
  rowNo: int("rowNo"),
  date: varchar("date", { length: 32 }),
  direction: varchar("direction", { length: 32 }),
  receivingChalan: varchar("receivingChalan", { length: 64 }),
  poNo: varchar("poNo", { length: 128 }),
  yarnCount: varchar("yarnCount", { length: 128 }),
  brand: varchar("brand", { length: 128 }),
  bags: decimal("bags", { precision: 14, scale: 2 }),
  kg: decimal("kg", { precision: 14, scale: 2 }),
  lotNo: varchar("lotNo", { length: 64 }),
  machineNo: int("machineNo"),
  fabricType: varchar("fabricType", { length: 128 }),
  contractNo: varchar("contractNo", { length: 128 }),
  yarnMill: varchar("yarnMill", { length: 128 }),
  contractBags: decimal("contractBags", { precision: 14, scale: 2 }),
  contractStatus: varchar("contractStatus", { length: 64 }),
});

export const erpProduction = mysqlTable("erp_production", {
  id: int("id").autoincrement().primaryKey(),
  rowNo: int("rowNo"),
  date: varchar("date", { length: 32 }),
  shift: varchar("shift", { length: 32 }),
  operator: varchar("operator", { length: 128 }),
  machineNo: int("machineNo"),
  poNo: varchar("poNo", { length: 128 }),
  fabricType: varchar("fabricType", { length: 128 }),
  kgProduced: decimal("kgProduced", { precision: 14, scale: 2 }),
  rate: decimal("rate", { precision: 12, scale: 2 }),
  amount: decimal("amount", { precision: 14, scale: 2 }),
  cumulativeKg: decimal("cumulativeKg", { precision: 14, scale: 2 }),
  requiredKg: decimal("requiredKg", { precision: 14, scale: 2 }),
  balanceKg: decimal("balanceKg", { precision: 14, scale: 2 }),
  alert: varchar("alert", { length: 128 }),
});

export const erpGreigeStock = mysqlTable("erp_greige_stock", {
  id: int("id").autoincrement().primaryKey(),
  poNo: varchar("poNo", { length: 128 }).notNull(),
  buyer: varchar("buyer", { length: 128 }),
  fabricType: varchar("fabricType", { length: 128 }),
  gsm: int("gsm"),
  requiredKg: decimal("requiredKg", { precision: 14, scale: 2 }),
  producedKg: decimal("producedKg", { precision: 14, scale: 2 }),
  extraKg: decimal("extraKg", { precision: 14, scale: 2 }),
  issuedToDyeKg: decimal("issuedToDyeKg", { precision: 14, scale: 2 }),
  returnedKg: decimal("returnedKg", { precision: 14, scale: 2 }),
  balanceKg: decimal("balanceKg", { precision: 14, scale: 2 }),
  productionPct: decimal("productionPct", { precision: 8, scale: 4 }),
  issuedPct: decimal("issuedPct", { precision: 8, scale: 4 }),
  status: varchar("status", { length: 128 }),
  delivery: varchar("delivery", { length: 32 }),
  alert: varchar("alert", { length: 255 }),
});

export const erpFabricLedger = mysqlTable("erp_fabric_ledger", {
  id: int("id").autoincrement().primaryKey(),
  rowNo: int("rowNo"),
  date: varchar("date", { length: 32 }),
  type: varchar("type", { length: 32 }),
  poNo: varchar("poNo", { length: 128 }),
  fabricType: varchar("fabricType", { length: 128 }),
  gsm: int("gsm"),
  fiber: varchar("fiber", { length: 128 }),
  lotNo: varchar("lotNo", { length: 64 }),
  vendor: varchar("vendor", { length: 128 }),
  chalanNo: varchar("chalanNo", { length: 64 }),
  issuedKg: decimal("issuedKg", { precision: 14, scale: 2 }),
  returnedKg: decimal("returnedKg", { precision: 14, scale: 2 }),
  remarks: text("remarks"),
  producedKg: decimal("producedKg", { precision: 14, scale: 2 }),
  issuedTotalKg: decimal("issuedTotalKg", { precision: 14, scale: 2 }),
  returnedTotalKg: decimal("returnedTotalKg", { precision: 14, scale: 2 }),
  balanceKg: decimal("balanceKg", { precision: 14, scale: 2 }),
  status: varchar("status", { length: 128 }),
});

export const erpMachines = mysqlTable("erp_machines", {
  id: int("id").autoincrement().primaryKey(),
  machineNo: int("machineNo").notNull(),
  category: varchar("category", { length: 128 }),
  gauge: int("gauge"),
  dia: decimal("dia", { precision: 8, scale: 2 }),
  specification: varchar("specification", { length: 128 }),
});

export const erpSalarySummary = mysqlTable("erp_salary_summary", {
  id: int("id").autoincrement().primaryKey(),
  operator: varchar("operator", { length: 128 }).notNull(),
  shift: varchar("shift", { length: 32 }),
  workingDays: decimal("workingDays", { precision: 10, scale: 2 }),
  totalKg: decimal("totalKg", { precision: 14, scale: 2 }),
  totalWages: decimal("totalWages", { precision: 14, scale: 2 }),
  arrears: decimal("arrears", { precision: 14, scale: 2 }),
  deductions: decimal("deductions", { precision: 14, scale: 2 }),
  netAmount: decimal("netAmount", { precision: 14, scale: 2 }),
  advance: decimal("advance", { precision: 14, scale: 2 }),
  balance: decimal("balance", { precision: 14, scale: 2 }),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type ErpOrder = typeof erpOrders.$inferSelect;
export type ErpProduction = typeof erpProduction.$inferSelect;
export type ErpGreigeStock = typeof erpGreigeStock.$inferSelect;
export type ErpYarnStock = typeof erpYarnStock.$inferSelect;
