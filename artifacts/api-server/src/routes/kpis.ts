import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { kpisTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateKpiBody, UpdateKpiBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/kpis", async (_req, res) => {
  const kpis = await db.select().from(kpisTable);
  res.json(kpis);
});

router.post("/kpis", async (req, res) => {
  const body = CreateKpiBody.parse(req.body);
  const [kpi] = await db.insert(kpisTable).values(body).returning();
  res.status(201).json(kpi);
});

router.patch("/kpis/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdateKpiBody.parse(req.body);
  const [updated] = await db.update(kpisTable).set({ ...body, updatedAt: new Date() }).where(eq(kpisTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(updated);
});

router.delete("/kpis/:id", async (req, res) => {
  await db.delete(kpisTable).where(eq(kpisTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

export default router;
