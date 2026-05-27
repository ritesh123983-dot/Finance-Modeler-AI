import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { financialModelsTable, modelVersionsTable, auditLogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  CreateModelBody,
  UpdateModelBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/models/summary", async (req, res) => {
  const models = await db.select().from(financialModelsTable).orderBy(desc(financialModelsTable.createdAt));
  const byType: Record<string, number> = {};
  for (const m of models) {
    byType[m.type] = (byType[m.type] ?? 0) + 1;
  }
  res.json({ total: models.length, byType, recentModels: models.slice(0, 5) });
});

router.get("/models", async (req, res) => {
  const models = await db.select().from(financialModelsTable).orderBy(desc(financialModelsTable.createdAt));
  res.json(models);
});

router.post("/models", async (req, res) => {
  const body = CreateModelBody.parse(req.body);
  const [model] = await db.insert(financialModelsTable).values(body).returning();
  await db.insert(auditLogsTable).values({
    entityType: "model",
    entityId: model!.id,
    action: "created",
    actor: "user",
    details: { name: model!.name },
  });
  res.status(201).json(model);
});

router.get("/models/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [model] = await db.select().from(financialModelsTable).where(eq(financialModelsTable.id, id));
  if (!model) return res.status(404).json({ error: "Not found" });
  return res.json(model);
});

router.patch("/models/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdateModelBody.parse(req.body);
  const [model] = await db.select().from(financialModelsTable).where(eq(financialModelsTable.id, id));
  if (!model) return res.status(404).json({ error: "Not found" });
  const versionCount = await db.select().from(modelVersionsTable).where(eq(modelVersionsTable.modelId, id));
  await db.insert(modelVersionsTable).values({
    modelId: id,
    version: versionCount.length + 1,
    snapshot: model as unknown as Record<string, unknown>,
    changedBy: "user",
    changeNote: "Updated via API",
  });
  const [updated] = await db.update(financialModelsTable).set({ ...body, updatedAt: new Date() }).where(eq(financialModelsTable.id, id)).returning();
  await db.insert(auditLogsTable).values({ entityType: "model", entityId: id, action: "updated", actor: "user", details: body as unknown as Record<string, unknown> });
  return res.json(updated);
});

router.delete("/models/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  await db.delete(financialModelsTable).where(eq(financialModelsTable.id, id));
  await db.insert(auditLogsTable).values({ entityType: "model", entityId: id, action: "deleted", actor: "user", details: {} });
  res.sendStatus(204);
});

router.get("/models/:id/versions", async (req, res) => {
  const id = Number(req.params["id"]);
  const versions = await db.select().from(modelVersionsTable).where(eq(modelVersionsTable.modelId, id)).orderBy(desc(modelVersionsTable.createdAt));
  res.json(versions);
});

export default router;
