import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { memosTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateMemoBody, UpdateMemoBody, GenerateMemoBody } from "@workspace/api-zod";
import { streamText } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/memos", async (_req, res) => {
  const memos = await db.select().from(memosTable).orderBy(desc(memosTable.createdAt));
  res.json(memos);
});

router.post("/memos", async (req, res) => {
  const body = CreateMemoBody.parse(req.body);
  const [memo] = await db.insert(memosTable).values(body).returning();
  res.status(201).json(memo);
});

router.get("/memos/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [memo] = await db.select().from(memosTable).where(eq(memosTable.id, id));
  if (!memo) return res.status(404).json({ error: "Not found" });
  return res.json(memo);
});

router.patch("/memos/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const body = UpdateMemoBody.parse(req.body);
  const [updated] = await db.update(memosTable).set({ ...body, updatedAt: new Date() }).where(eq(memosTable.id, id)).returning();
  if (!updated) return res.status(404).json({ error: "Not found" });
  return res.json(updated);
});

router.delete("/memos/:id", async (req, res) => {
  await db.delete(memosTable).where(eq(memosTable.id, Number(req.params["id"])));
  res.sendStatus(204);
});

router.post("/memos/:id/generate", async (req, res) => {
  const id = Number(req.params["id"]);
  const [memo] = await db.select().from(memosTable).where(eq(memosTable.id, id));
  if (!memo) return res.status(404).json({ error: "Not found" });
  const { section, context } = GenerateMemoBody.parse(req.body);

  const sectionPrompts: Record<string, string> = {
    executive_summary: "Write a concise executive summary covering investment thesis, key highlights, and recommendation.",
    investment_thesis: "Articulate a compelling investment thesis with 3-5 key value drivers and catalysts.",
    business_overview: "Describe the business model, competitive positioning, market opportunity, and key products/services.",
    financial_analysis: "Analyze the financial profile including revenue growth, margins, return metrics, and balance sheet strength.",
    valuation: "Provide a valuation analysis using DCF, comparable companies, and precedent transactions. Include a price target.",
    risks: "Identify and assess key investment risks across business, market, financial, and regulatory dimensions.",
    conclusion: "Provide a clear investment recommendation with price target, key catalysts, and return potential.",
  };

  const prompt = sectionPrompts[section] ?? `Write the ${section} section for this investment memo.`;
  const system = `You are a senior investment analyst at a top-tier investment bank writing a professional investment memo for ${memo.companyName ?? "the target company"} (${memo.ticker ?? ""}).
Type: ${memo.type}
${context ? `Additional context: ${context}` : ""}

Write in professional financial analyst style. Be specific, data-driven, and actionable.`;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  await streamText({
    system,
    prompt,
    onChunk: (chunk) => res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`),
    onDone: () => { res.write("data: [DONE]\n\n"); res.end(); },
    onError: (err) => { res.write(`data: ${JSON.stringify({ error: String(err) })}\n\n`); res.end(); },
  });
});

export default router;
