import { z } from "zod";
import {
  getErpDashboard,
  getErpSummaryReadiness,
  listErpOrders,
  listErpProduction,
  listErpStock,
  getKnitterBalance,
  getWageReport,
  listErpUsers,
} from "./erp";
import {
  getSessionCookieName,
  getSessionCookieOptions,
} from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

const listInput = z
  .object({
    query: z.string().optional(),
    status: z.string().optional(),
  })
  .optional();

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(getSessionCookieName(ctx.req), {
        ...cookieOptions,
        maxAge: -1,
      });
      return { success: true } as const;
    }),
  }),
  erp: router({
    dashboard: publicProcedure.query(() => getErpDashboard()),
    orders: publicProcedure.input(listInput).query(({ input }) => listErpOrders(input)),
    production: publicProcedure.input(listInput).query(({ input }) => listErpProduction(input)),
    stock: publicProcedure.input(listInput).query(({ input }) => listErpStock(input)),
    knitterBalance: publicProcedure.query(() => getKnitterBalance()),
    readiness: publicProcedure.query(() => getErpSummaryReadiness()),
    wagesReport: publicProcedure
      .input(z.object({ type: z.enum(["daily", "weekly", "mid-monthly", "monthly"]), anchorDate: z.string().optional() }))
      .query(({ input }) => getWageReport(input)),
  }),
  team: router({
    directory: protectedProcedure.query(() => listErpUsers()),
  }),
});

export type AppRouter = typeof appRouter;
