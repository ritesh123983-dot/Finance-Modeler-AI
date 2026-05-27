import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { watchlistTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { AddWatchlistItemBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/watchlist", async (_req, res) => {
  const items = await db.select().from(watchlistTable).orderBy(desc(watchlistTable.createdAt));
  res.json(items);
});

router.post("/watchlist", async (req, res) => {
  const body = AddWatchlistItemBody.parse(req.body);
  const [item] = await db.insert(watchlistTable).values(body).returning();
  res.status(201).json(item);
});

router.delete("/watchlist/:id", async (req, res) => {
  await db.delete(watchlistTable).where(eq(watchlistTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

export default router;
