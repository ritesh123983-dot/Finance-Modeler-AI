import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { auditLogsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/audit", async (req, res) => {
  const { entityType, entityId } = req.query;
  let query = db.select().from(auditLogsTable).orderBy(desc(auditLogsTable.createdAt)).$dynamic();
  if (entityType && typeof entityType === "string") {
    query = query.where(eq(auditLogsTable.entityType, entityType));
  }
  if (entityId && typeof entityId === "string") {
    query = query.where(eq(auditLogsTable.entityId, Number(entityId)));
  }
  const logs = await query.limit(100);
  res.json(logs);
});

export default router;
