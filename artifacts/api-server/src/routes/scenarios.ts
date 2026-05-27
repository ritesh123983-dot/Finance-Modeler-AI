import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { scenariosTable, simulationsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateScenarioBody, RunMonteCarloBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/scenarios", async (_req, res) => {
  const scenarios = await db.select().from(scenariosTable).orderBy(desc(scenariosTable.createdAt));
  res.json(scenarios);
});

router.post("/scenarios", async (req, res) => {
  const body = CreateScenarioBody.parse(req.body);
  const [scenario] = await db.insert(scenariosTable).values({
    name: body.name,
    modelId: body.modelId ?? null,
    scenarioType: body.scenarioType,
    variables: body.variables,
    description: body.description ?? null,
    results: null,
  }).returning();
  res.status(201).json(scenario);
});

router.get("/scenarios/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [scenario] = await db.select().from(scenariosTable).where(eq(scenariosTable.id, id));
  if (!scenario) return res.status(404).json({ error: "Not found" });
  return res.json(scenario);
});

router.delete("/scenarios/:id", async (req, res) => {
  await db.delete(scenariosTable).where(eq(scenariosTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

router.get("/simulations", async (_req, res) => {
  const sims = await db.select().from(simulationsTable).orderBy(desc(simulationsTable.createdAt));
  res.json(sims);
});

router.post("/simulations/montecarlo", async (req, res) => {
  const body = RunMonteCarloBody.parse(req.body);
  const { iterations, variables, outputMetric, modelId } = body;

  // Monte Carlo simulation: sample each variable and compute output
  const results: number[] = [];
  for (let i = 0; i < iterations; i++) {
    let value = 0;
    for (const variable of variables) {
      const v = variable as { mean?: number; stdDev?: number; weight?: number };
      const mean = v.mean ?? 0;
      const std = v.stdDev ?? mean * 0.1;
      const weight = v.weight ?? 1;
      // Box-Muller transform
      const u1 = Math.random() || 1e-10;
      const u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      value += (mean + std * z) * weight;
    }
    results.push(value);
  }
  results.sort((a, b) => a - b);
  const mean = results.reduce((s, v) => s + v, 0) / results.length;
  const median = results[Math.floor(results.length / 2)] ?? 0;
  const variance = results.reduce((s, v) => s + (v - mean) ** 2, 0) / results.length;
  const stdDev = Math.sqrt(variance);
  const idx = (pct: number) => Math.floor((pct / 100) * results.length);

  const [sim] = await db.insert(simulationsTable).values({
    modelId: modelId ?? null,
    iterations,
    outputMetric,
    mean: String(mean),
    p5: String(results[idx(5)] ?? 0),
    p95: String(results[idx(95)] ?? 0),
    distribution: results.slice(0, 200),
  }).returning();

  res.json({
    id: sim!.id,
    modelId: sim!.modelId,
    iterations,
    mean,
    median,
    stdDev,
    p5: results[idx(5)] ?? 0,
    p25: results[idx(25)] ?? 0,
    p75: results[idx(75)] ?? 0,
    p95: results[idx(95)] ?? 0,
    distribution: results.slice(0, 200),
    createdAt: sim!.createdAt,
  });
});

export default router;
