import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { macroIndicatorsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/macro/indicators", async (_req, res) => {
  const indicators = await db.select().from(macroIndicatorsTable);
  if (indicators.length === 0) {
    // Seed with common macro indicators
    const defaults = [
      { name: "Federal Funds Rate", code: "FEDFUNDS", value: 5.33, previousValue: 5.5, change: -0.17, unit: "%", frequency: "monthly", source: "Federal Reserve" },
      { name: "CPI Inflation (YoY)", code: "CPIAUCSL", value: 3.4, previousValue: 3.1, change: 0.3, unit: "%", frequency: "monthly", source: "Bureau of Labor Statistics" },
      { name: "US GDP Growth (QoQ)", code: "GDP", value: 2.8, previousValue: 3.1, change: -0.3, unit: "%", frequency: "quarterly", source: "Bureau of Economic Analysis" },
      { name: "Unemployment Rate", code: "UNRATE", value: 3.9, previousValue: 3.7, change: 0.2, unit: "%", frequency: "monthly", source: "Bureau of Labor Statistics" },
      { name: "10-Year Treasury Yield", code: "DGS10", value: 4.25, previousValue: 4.1, change: 0.15, unit: "%", frequency: "daily", source: "Federal Reserve" },
      { name: "US Dollar Index", code: "DXY", value: 104.2, previousValue: 103.8, change: 0.4, unit: "index", frequency: "daily", source: "ICE" },
      { name: "WTI Crude Oil", code: "DCOILWTICO", value: 78.5, previousValue: 75.2, change: 3.3, unit: "USD/bbl", frequency: "daily", source: "EIA" },
      { name: "VIX Volatility Index", code: "VIXCLS", value: 16.8, previousValue: 18.2, change: -1.4, unit: "index", frequency: "daily", source: "CBOE" },
    ];
    await db.insert(macroIndicatorsTable).values(defaults);
    return res.json(defaults.map((d, i) => ({ ...d, id: i + 1, history: [], lastUpdated: new Date() })));
  }
  return res.json(indicators);
});

router.get("/macro/indicators/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [indicator] = await db.select().from(macroIndicatorsTable).where(eq(macroIndicatorsTable.id, id));
  if (!indicator) return res.status(404).json({ error: "Not found" });
  return res.json(indicator);
});

export default router;
