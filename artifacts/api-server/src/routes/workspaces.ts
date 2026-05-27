import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { workspacesTable, workspaceMembersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateWorkspaceBody, AddWorkspaceMemberBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/workspaces", async (_req, res) => {
  const workspaces = await db.select().from(workspacesTable).orderBy(desc(workspacesTable.createdAt));
  const result = await Promise.all(workspaces.map(async (w) => {
    const members = await db.select().from(workspaceMembersTable).where(eq(workspaceMembersTable.workspaceId, w.id));
    return { ...w, memberCount: members.length, modelCount: 0 };
  }));
  res.json(result);
});

router.post("/workspaces", async (req, res) => {
  const body = CreateWorkspaceBody.parse(req.body);
  const [workspace] = await db.insert(workspacesTable).values(body).returning();
  res.status(201).json({ ...workspace, memberCount: 0, modelCount: 0 });
});

router.get("/workspaces/:id/members", async (req, res) => {
  const id = Number(req.params["id"]);
  const members = await db.select().from(workspaceMembersTable).where(eq(workspaceMembersTable.workspaceId, id));
  res.json(members);
});

router.post("/workspaces/:id/members", async (req, res) => {
  const workspaceId = Number(req.params["id"]);
  const body = AddWorkspaceMemberBody.parse(req.body);
  const [member] = await db.insert(workspaceMembersTable).values({ ...body, workspaceId }).returning();
  res.status(201).json(member);
});

export default router;
