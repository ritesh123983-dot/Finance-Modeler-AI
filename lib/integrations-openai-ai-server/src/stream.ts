import { getOpenAIClient } from "./client";

interface StreamTextOptions {
  system?: string;
  prompt: string;
  messages?: Array<{ role: "user" | "assistant"; content: string }>;
  model?: string;
  onChunk: (chunk: string) => void;
  onDone: () => void;
  onError: (err: unknown) => void;
}

export async function streamText(opts: StreamTextOptions): Promise<void> {
  const { system, prompt, messages = [], model = "gpt-4o-mini", onChunk, onDone, onError } = opts;
  try {
    const client = getOpenAIClient();
    const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [];
    if (system) chatMessages.push({ role: "system", content: system });
    for (const m of messages) chatMessages.push(m);
    if (!messages.length || messages[messages.length - 1]?.role !== "user") {
      chatMessages.push({ role: "user", content: prompt });
    }

    const stream = await client.chat.completions.create({
      model,
      messages: chatMessages,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) onChunk(delta);
    }
    onDone();
  } catch (err) {
    onError(err);
  }
}
