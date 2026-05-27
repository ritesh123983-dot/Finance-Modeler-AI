import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { transcriptsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateTranscriptBody, AnalyzeTranscriptBody } from "@workspace/api-zod";
import { streamText } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/transcripts", async (_req, res) => {
  const transcripts = await db.select().from(transcriptsTable).orderBy(desc(transcriptsTable.createdAt));
  res.json(transcripts);
});

router.post("/transcripts", async (req, res) => {
  const body = CreateTranscriptBody.parse(req.body);
  const [transcript] = await db.insert(transcriptsTable).values(body).returning();
  res.status(201).json(transcript);
});

router.post("/transcripts/:id/analyze", async (req, res) => {
  const id = Number(req.params["id"]);
  const [transcript] = await db.select().from(transcriptsTable).where(eq(transcriptsTable.id, id));
  if (!transcript) return res.status(404).json({ error: "Not found" });
  const { analysisType } = AnalyzeTranscriptBody.parse(req.body);

  const promptMap: Record<string, string> = {
    sentiment: `Analyze the sentiment of this earnings call transcript for ${transcript.companyName} (${transcript.ticker}) Q${transcript.quarter} ${transcript.year}. Classify overall sentiment and highlight key bullish/bearish signals.`,
    key_topics: `Extract the top 5-7 key topics discussed in this earnings call for ${transcript.companyName}. Focus on strategic priorities, growth drivers, and management concerns.`,
    guidance: `Summarize the forward guidance provided by ${transcript.companyName} management in this earnings call. Include revenue, margin, and any quantitative targets.`,
    risks: `Identify the key risks and challenges mentioned or implied in this earnings call for ${transcript.companyName}. Categorize by market, operational, and financial risks.`,
    summary: `Provide a concise executive summary of this ${transcript.companyName} Q${transcript.quarter} ${transcript.year} earnings call covering key financial results, management commentary, and outlook.`,
  };

  const systemPrompt = `You are a buy-side equity research analyst specializing in earnings call analysis. Provide structured, actionable insights in professional analyst format.

Transcript content:
${transcript.content.substring(0, 8000)}`;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  await streamText({
    system: systemPrompt,
    prompt: promptMap[analysisType] ?? promptMap["summary"]!,
    onChunk: (chunk) => res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`),
    onDone: () => {
      res.write("data: [DONE]\n\n");
      res.end();
    },
    onError: (err) => {
      res.write(`data: ${JSON.stringify({ error: String(err) })}\n\n`);
      res.end();
    },
  });
});

export default router;
