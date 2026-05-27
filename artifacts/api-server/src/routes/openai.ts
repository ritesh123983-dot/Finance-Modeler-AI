import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { conversations as conversationsTable, messages as messagesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateOpenaiConversationBody, SendOpenaiMessageBody } from "@workspace/api-zod";
import { streamText } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

router.get("/openai/conversations", async (_req, res) => {
  const conversations = await db.select().from(conversationsTable).orderBy(desc(conversationsTable.createdAt));
  res.json(conversations);
});

router.post("/openai/conversations", async (req, res) => {
  const body = CreateOpenaiConversationBody.parse(req.body);
  const [conversation] = await db.insert(conversationsTable).values(body).returning();
  res.status(201).json(conversation);
});

router.get("/openai/conversations/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [conversation] = await db.select().from(conversationsTable).where(eq(conversationsTable.id, id));
  if (!conversation) return res.status(404).json({ error: "Not found" });
  const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id));
  return res.json({ ...conversation, messages });
});

router.delete("/openai/conversations/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  await db.delete(messagesTable).where(eq(messagesTable.conversationId, id));
  await db.delete(conversationsTable).where(eq(conversationsTable.id, id));
  res.sendStatus(204);
});

router.get("/openai/conversations/:id/messages", async (req, res) => {
  const id = Number(req.params["id"]);
  const messages = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, id));
  res.json(messages);
});

router.post("/openai/conversations/:id/messages", async (req, res) => {
  const conversationId = Number(req.params["id"]);
  const { content, context } = SendOpenaiMessageBody.parse(req.body);

  await db.insert(messagesTable).values({ conversationId, role: "user", content });

  const history = await db.select().from(messagesTable).where(eq(messagesTable.conversationId, conversationId));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  await streamText({
    system: `You are FinModel Pro's AI financial assistant — a CFI-certified financial analyst with expertise in investment banking, private equity, equity research, and corporate finance. You help finance professionals with:
- Financial modeling (DCF, LBO, M&A, Comps)
- Investment analysis and due diligence
- SEC filing interpretation
- Market and industry research
- Portfolio management
- Valuation methodologies
- Financial statement analysis

Provide precise, actionable, professional-grade responses. Use structured formats with headers and bullet points. Include specific numbers, formulas, and examples where relevant.${context ? `\n\nAdditional context: ${context}` : ""}`,
    messages: history.map(m => ({ role: m.role as "user" | "assistant", content: m.content })),
    prompt: content,
    onChunk: (chunk) => {
      fullResponse += chunk;
      res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
    },
    onDone: async () => {
      await db.insert(messagesTable).values({ conversationId, role: "assistant", content: fullResponse });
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
