import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { portfoliosTable, holdingsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreatePortfolioBody, UpdatePortfolioBody, AddHoldingBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/portfolios", async (_req, res) => {
  const portfolios = await db.select().from(portfoliosTable).orderBy(desc(portfoliosTable.createdAt));
  const result = await Promise.all(
    portfolios.map(async (p) => {
      const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, p.id));
      const totalValue = holdings.reduce((sum, h) => sum + (h.currentPrice ?? h.costBasis) * h.shares, 0);
      return { ...p, holdingsCount: holdings.length, totalValue };
    })
  );
  res.json(result);
});

router.post("/portfolios", async (req, res) => {
  const body = CreatePortfolioBody.parse(req.body);
  const [portfolio] = await db.insert(portfoliosTable).values(body).returning();
  res.status(201).json({ ...portfolio, holdingsCount: 0 });
});

router.get("/portfolios/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [portfolio] = await db.select().from(portfoliosTable).where(eq(portfoliosTable.id, id));
  if (!portfolio) return res.status(404).json({ error: "Not found" });
  const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, id));
  return res.json({ ...portfolio, holdingsCount: holdings.length });
});

router.patch("/portfolios/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdatePortfolioBody.parse(req.body);
  const [updated] = await db.update(portfoliosTable).set({ ...body, updatedAt: new Date() }).where(eq(portfoliosTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json({ ...updated, holdingsCount: 0 });
});

router.delete("/portfolios/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  await db.delete(holdingsTable).where(eq(holdingsTable.portfolioId, id));
  await db.delete(portfoliosTable).where(eq(portfoliosTable.id, id));
  res.sendStatus(204);
});

router.get("/portfolios/:id/holdings", async (req, res) => {
  const id = Number(req.params["id"]);
  const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, id));
  res.json(holdings.map(h => ({
    ...h,
    marketValue: (h.currentPrice ?? h.costBasis) * h.shares,
    gainLoss: ((h.currentPrice ?? h.costBasis) - h.costBasis) * h.shares,
    gainLossPercent: h.costBasis > 0 ? ((h.currentPrice ?? h.costBasis) - h.costBasis) / h.costBasis * 100 : 0,
  })));
});

router.post("/portfolios/:id/holdings", async (req, res) => {
  const portfolioId = Number(req.params["id"]);
  const body = AddHoldingBody.parse(req.body);
  const [holding] = await db.insert(holdingsTable).values({ ...body, portfolioId }).returning();
  res.status(201).json(holding);
});

router.get("/portfolios/:id/performance", async (req, res) => {
  const id = Number(req.params["id"]);
  const [portfolio] = await db.select().from(portfoliosTable).where(eq(portfoliosTable.id, id));
  if (!portfolio) return res.status(404).json({ error: "Not found" });
  const holdings = await db.select().from(holdingsTable).where(eq(holdingsTable.portfolioId, id));
  const totalCost = holdings.reduce((s, h) => s + h.costBasis * h.shares, 0);
  const totalValue = holdings.reduce((s, h) => s + (h.currentPrice ?? h.costBasis) * h.shares, 0);
  const sectorAllocation: Record<string, number> = {};
  for (const h of holdings) {
    const sector = h.sector ?? "Other";
    sectorAllocation[sector] = (sectorAllocation[sector] ?? 0) + (h.currentPrice ?? h.costBasis) * h.shares;
  }
  const topHoldings = holdings
    .map(h => ({
      ...h,
      marketValue: (h.currentPrice ?? h.costBasis) * h.shares,
      gainLoss: ((h.currentPrice ?? h.costBasis) - h.costBasis) * h.shares,
      gainLossPercent: h.costBasis > 0 ? ((h.currentPrice ?? h.costBasis) - h.costBasis) / h.costBasis * 100 : 0,
      weight: totalValue > 0 ? (h.currentPrice ?? h.costBasis) * h.shares / totalValue * 100 : 0,
    }))
    .sort((a, b) => b.marketValue - a.marketValue)
    .slice(0, 5);

  res.json({
    portfolioId: id,
    totalValue,
    totalCost,
    totalGainLoss: totalValue - totalCost,
    totalGainLossPercent: totalCost > 0 ? (totalValue - totalCost) / totalCost * 100 : 0,
    topHoldings,
    sectorAllocation,
    performanceHistory: [],
  });
});

export default router;
