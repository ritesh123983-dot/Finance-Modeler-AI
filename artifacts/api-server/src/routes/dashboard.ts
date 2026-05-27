import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  financialModelsTable,
  datasetsTable,
  watchlistTable,
  secAnalysesTable,
  portfoliosTable,
  alertsTable,
  auditLogsTable,
} from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/stats", async (req, res) => {
  const [models, datasets, watchlist, analyses, portfolios, alerts, recentAudit] = await Promise.all([
    db.select().from(financialModelsTable),
    db.select().from(datasetsTable),
    db.select().from(watchlistTable),
    db.select().from(secAnalysesTable),
    db.select().from(portfoliosTable),
    db.select().from(alertsTable).where(eq(alertsTable.isActive, true)),
    db.select().from(auditLogsTable).orderBy(desc(auditLogsTable.createdAt)).limit(10),
  ]);

  const modelsByType: Record<string, number> = {};
  for (const m of models) {
    modelsByType[m.type] = (modelsByType[m.type] ?? 0) + 1;
  }

  res.json({
    totalModels: models.length,
    activeDatasets: datasets.length,
    watchlistCount: watchlist.length,
    savedAnalyses: analyses.length,
    portfolioCount: portfolios.length,
    activeAlerts: alerts.length,
    recentActivity: recentAudit,
    modelsByType,
  });
});

export default router;
