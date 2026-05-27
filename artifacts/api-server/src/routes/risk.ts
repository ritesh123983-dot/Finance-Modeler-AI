import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { riskAnalysesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { CreateRiskAnalysisBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/risk/analyses", async (_req, res) => {
  const analyses = await db.select().from(riskAnalysesTable).orderBy(desc(riskAnalysesTable.createdAt));
  res.json(analyses);
});

router.post("/risk/analyses", async (req, res) => {
  const body = CreateRiskAnalysisBody.parse(req.body);
  const { name, modelId, riskType, inputs } = body;

  // Compute basic risk metrics from inputs
  const inp = (inputs ?? {}) as Record<string, number>;
  const beta = inp["beta"] ?? 1.0;
  const volatility = inp["volatility"] ?? 0.15;
  const leverage = inp["leverage"] ?? 2.0;
  const concentration = inp["concentration"] ?? 0.3;

  const riskScore = Math.min(10, (beta * 2 + volatility * 10 + leverage * 0.5 + concentration * 5) / 4);
  const findings: string[] = [];
  if (beta > 1.5) findings.push("High market beta indicates elevated systematic risk exposure.");
  if (volatility > 0.25) findings.push("Above-average volatility suggests significant price uncertainty.");
  if (leverage > 3) findings.push("High financial leverage amplifies downside risk in adverse scenarios.");
  if (concentration > 0.4) findings.push("Concentration risk: significant exposure to single position or sector.");
  if (findings.length === 0) findings.push("Risk profile appears within normal parameters.");

  const metrics = { beta, volatility, leverage, concentration, sharpeRatio: (0.08 - 0.05) / volatility, var95: -volatility * 1.645 };
  const [analysis] = await db.insert(riskAnalysesTable).values({
    name,
    modelId: modelId ?? null,
    riskType,
    metrics,
    findings,
    riskScore,
  }).returning();

  res.status(201).json(analysis);
});

export default router;
