import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { datasetsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateDatasetBody, UpdateDatasetBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/datasets", async (_req, res) => {
  const datasets = await db.select().from(datasetsTable).orderBy(desc(datasetsTable.createdAt));
  res.json(datasets);
});

router.post("/datasets", async (req, res) => {
  const body = CreateDatasetBody.parse(req.body);
  const [dataset] = await db.insert(datasetsTable).values(body).returning();
  res.status(201).json(dataset);
});

router.get("/datasets/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [dataset] = await db.select().from(datasetsTable).where(eq(datasetsTable.id, id));
  if (!dataset) return res.status(404).json({ error: "Not found" });
  return res.json(dataset);
});

router.patch("/datasets/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdateDatasetBody.parse(req.body);
  const [updated] = await db.update(datasetsTable).set({ ...body, updatedAt: new Date() }).where(eq(datasetsTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(updated);
});

router.delete("/datasets/:id", async (req, res) => {
  await db.delete(datasetsTable).where(eq(datasetsTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

export default router;
