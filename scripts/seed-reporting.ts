import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { getDb } from "../server/db";
import {
  erpFabricLedger,
  erpGreigeStock,
  erpImportBatches,
  erpMachines,
  erpOrders,
  erpProduction,
  erpRecipes,
  erpSalarySummary,
  erpYarnLedger,
  erpYarnRequirements,
  erpYarnStock,
} from "../drizzle/schema";

const ROOT = resolve(__dirname, "..");
const chunkSize = 250;
type AnyRow = Record<string, unknown>;

type Dataset = {
  meta: AnyRow;
  orders: AnyRow[];
  recipes: AnyRow[];
  yarnStock: AnyRow[];
  yarnRequirements: AnyRow[];
  yarnLedger: AnyRow[];
  production: AnyRow[];
  greigeStock: AnyRow[];
  fabricLedger: AnyRow[];
  machines: AnyRow[];
  salary: AnyRow[];
};

async function main() {
  const sourcePath = process.argv[2] ?? resolve(ROOT, "data/reporting-master.json");
  const db = await getDb();
  if (!db) throw new Error("DATABASE_URL is not available; cannot seed REPORTING_MASTER.xlsx");
  const database = db as NonNullable<typeof db>;

  const dataset = JSON.parse(await readFile(sourcePath, "utf8")) as Dataset;
  async function insertInChunks(table: any, rows: AnyRow[]) {
    for (let index = 0; index < rows.length; index += chunkSize) {
      const chunk = rows.slice(index, index + chunkSize);
      if (chunk.length > 0) await database.insert(table).values(chunk as any);
    }
  }

  // The import is deliberately reset-and-load so the workbook remains an authoritative snapshot.
  // Run this script only when the owner intends to refresh the ERP snapshot.
  await database.delete(erpImportBatches);
  await database.delete(erpSalarySummary);
  await database.delete(erpMachines);
  await database.delete(erpFabricLedger);
  await database.delete(erpGreigeStock);
  await database.delete(erpProduction);
  await database.delete(erpYarnLedger);
  await database.delete(erpYarnRequirements);
  await database.delete(erpYarnStock);
  await database.delete(erpRecipes);
  await database.delete(erpOrders);

  await insertInChunks(erpOrders, dataset.orders);
  await insertInChunks(erpRecipes, dataset.recipes.map((row) => ({ ...row, yarns: JSON.stringify(row.yarns ?? []) })));
  await insertInChunks(erpYarnStock, dataset.yarnStock);
  await insertInChunks(erpYarnRequirements, dataset.yarnRequirements);
  await insertInChunks(erpYarnLedger, dataset.yarnLedger);
  await insertInChunks(erpProduction, dataset.production);
  await insertInChunks(erpGreigeStock, dataset.greigeStock);
  await insertInChunks(erpFabricLedger, dataset.fabricLedger);
  await insertInChunks(erpMachines, dataset.machines);
  await insertInChunks(erpSalarySummary, dataset.salary);
  await database.insert(erpImportBatches).values({
    sourceFile: String(dataset.meta.sourceFile ?? "REPORTING_MASTER.xlsx"),
    importedAt: String(dataset.meta.importedAt ?? new Date().toISOString()),
    sheetCount: Number(dataset.meta.sheetCount ?? 0),
    rawCells: Number(dataset.meta.rawCells ?? 0),
    formulaErrors: Number(dataset.meta.formulaErrors ?? 0),
    recordCounts: JSON.stringify({
      orders: dataset.orders.length,
      recipes: dataset.recipes.length,
      yarnStock: dataset.yarnStock.length,
      yarnRequirements: dataset.yarnRequirements.length,
      yarnLedger: dataset.yarnLedger.length,
      production: dataset.production.length,
      greigeStock: dataset.greigeStock.length,
      fabricLedger: dataset.fabricLedger.length,
      machines: dataset.machines.length,
      salary: dataset.salary.length,
    }),
  });

  console.log("Mortex ERP seed complete", {
    source: dataset.meta.sourceFile,
    orders: dataset.orders.length,
    productionRows: dataset.production.length,
    yarnLedgerRows: dataset.yarnLedger.length,
  });
}

main().catch((error) => {
  console.error("Mortex ERP seed failed", error);
  process.exitCode = 1;
});
