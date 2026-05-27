import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { alertsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateAlertBody, UpdateAlertBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/alerts", async (_req, res) => {
  const alerts = await db.select().from(alertsTable).orderBy(desc(alertsTable.createdAt));
  res.json(alerts);
});

router.post("/alerts", async (req, res) => {
  const body = CreateAlertBody.parse(req.body);
  const [alert] = await db.insert(alertsTable).values(body).returning();
  res.status(201).json(alert);
});

router.patch("/alerts/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdateAlertBody.parse(req.body);
  const [updated] = await db.update(alertsTable).set(body).where(eq(alertsTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(updated);
});

router.delete("/alerts/:id", async (req, res) => {
  await db.delete(alertsTable).where(eq(alertsTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

export default router;
