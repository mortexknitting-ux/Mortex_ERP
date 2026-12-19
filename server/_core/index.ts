import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { createCorsMiddleware } from "./cors";
import { clearLegacySessionCookie } from "./cookies";
import { startReportingSync } from "../reporting-sync";
import { getErpSnapshot } from "../erp";

async function startServer() {
  const app = express();
  const server = createServer(app);
  startReportingSync();

  app.use(createCorsMiddleware());
  app.use(clearLegacySessionCookie());

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  registerStorageProxy(app);
  registerOAuthRoutes(app);

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // Read-only dataset for the Android app's live sync (REPORTING_MASTER data held in the database).
  app.get("/api/erp/snapshot", async (_req, res) => {
    try {
      const snapshot = await getErpSnapshot();
      if (!snapshot) return res.status(503).json({ error: "database unavailable" });
      res.json(snapshot);
    } catch {
      res.status(500).json({ error: "snapshot failed" });
    }
  });

  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    }),
  );

  const port = parseInt(process.env.PORT || "3000");
  server.listen(port, () => {
    console.log("[api] server listening");
  });
}

startServer().catch(() => {
  console.error("[api] server failed to start");
});
