import { useState, useRef, useEffect } from "react";
import {
  useListOpenaiConversations, useCreateOpenaiConversation, useGetOpenaiConversation, useDeleteOpenaiConversation
} from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

function ConversationView({ id }: { id: number }) {
  const { data: conv } = useGetOpenaiConversation(id);
  const [input, setInput] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [localMessages, setLocalMessages] = useState<Array<{ role: string; content: string }>>([]);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = [...(conv?.messages ?? []), ...localMessages];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingText]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;
    const userMsg = input.trim();
    setInput("");
    setLocalMessages(msgs => [...msgs, { role: "user", content: userMsg }]);
    setStreamingText("");
    setIsStreaming(true);
    abortRef.current = new AbortController();
    let full = "";
    try {
      const res = await fetch(`/api/openai/conversations/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg }),
        signal: abortRef.current.signal,
      });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const lines = decoder.decode(value).split("\n");
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try { const p = JSON.parse(data); if (p.text) { full += p.text; setStreamingText(t => t + p.text); } } catch { /* skip */ }
        }
      }
      setLocalMessages(msgs => [...msgs, { role: "assistant", content: full }]);
      setStreamingText("");
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    } finally { setIsStreaming(false); }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-xs text-muted-foreground/50 text-center pt-12">
            Ask anything about financial modeling, valuation, M&A, PE, or equity research...
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-2xl text-xs leading-relaxed rounded-sm px-4 py-3 ${
              m.role === "user"
                ? "bg-primary text-primary-foreground ml-12"
                : "bg-card border border-border mr-12"
            }`}>
              {m.role === "assistant" && (
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">FinModel AI</div>
              )}
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          </div>
        ))}
        {streamingText && (
          <div className="flex justify-start">
            <div className="max-w-2xl text-xs leading-relaxed rounded-sm px-4 py-3 bg-card border border-border mr-12">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center gap-1">
                FinModel AI <span className="w-1 h-1 rounded-full bg-primary animate-pulse inline-block" />
              </div>
              <div className="whitespace-pre-wrap">{streamingText}</div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-border p-4">
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask about DCF, LBO, valuation, market data, SEC filings..."
            className="flex-1 bg-card border border-border rounded-sm px-4 py-2.5 text-xs outline-none focus:border-primary"
            disabled={isStreaming}
          />
          <button type="submit" disabled={isStreaming || !input.trim()}
            className="text-xs px-4 py-2.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 disabled:opacity-50">
            {isStreaming ? "..." : "Send"}
          </button>
          {isStreaming && (
            <button type="button" onClick={() => abortRef.current?.abort()} className="text-xs px-3 py-2.5 bg-secondary rounded-sm">
              Stop
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

const SUGGESTED_PROMPTS = [
  "Build a DCF model for Apple with 5-year projections at 10% WACC",
  "Explain the key metrics to evaluate in an LBO analysis",
  "What are the main risks in a typical M&A transaction?",
  "How do you calculate WACC and what are its components?",
  "Analyze the key differences between EV/EBITDA and P/E multiples",
  "Walk me through a precedent transaction analysis step by step",
];

export default function AIChat() {
  const { data: conversations } = useListOpenaiConversations();
  const createConversation = useCreateOpenaiConversation();
  const deleteConversation = useDeleteOpenaiConversation();
  const [selected, setSelected] = useState<number | null>(null);

  const handleNew = () => {
    const title = `Conversation ${new Date().toLocaleTimeString()}`;
    createConversation.mutate({ data: { title } }, { onSuccess: (c) => setSelected(c.id) });
  };

  return (
    <div>
      <PageHeader
        title="AI Financial Assistant"
        description="CFI-style financial intelligence powered by GPT-4"
        actions={
          <button onClick={handleNew} disabled={createConversation.isPending}
            className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Chat
          </button>
        }
      />
      <div className="flex h-[calc(100vh-97px)]">
        <div className="w-52 border-r border-border flex flex-col">
          <div className="flex-1 overflow-y-auto">
            {(conversations ?? []).length === 0 && (
              <div className="p-4 space-y-2">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Suggested</div>
                {SUGGESTED_PROMPTS.map((p, i) => (
                  <button key={i} onClick={() => {
                    createConversation.mutate({ data: { title: p.slice(0, 40) + "..." } }, { onSuccess: (c) => setSelected(c.id) });
                  }} className="w-full text-left text-[10px] text-muted-foreground hover:text-foreground px-2 py-1.5 rounded-sm hover:bg-muted/30 leading-relaxed">
                    {p}
                  </button>
                ))}
              </div>
            )}
            {(conversations ?? []).map(c => (
              <div key={c.id}
                onClick={() => setSelected(c.id)}
                className={`flex items-center justify-between px-3 py-2.5 cursor-pointer border-l-2 transition-colors ${selected === c.id ? "bg-primary/5 border-primary" : "border-transparent hover:bg-muted/20"}`}>
                <div className="flex-1 min-w-0">
                  <div className="text-xs truncate">{c.title}</div>
                  <div className="text-[10px] text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()}</div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteConversation.mutate({ id: c.id }); if (selected === c.id) setSelected(null); }}
                  className="text-[10px] text-muted-foreground/30 hover:text-red-400 ml-1 shrink-0">✕</button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1">
          {selected ? (
            <ConversationView id={selected} />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="text-2xl font-bold text-primary tracking-wider">FinModel AI</div>
              <div className="text-xs text-muted-foreground max-w-sm">
                Your CFI-certified financial intelligence assistant. Ask about valuation, modeling, M&A, LBO, macro economics, or any finance topic.
              </div>
              <button onClick={handleNew} className="text-xs px-6 py-2.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
                Start New Conversation
              </button>
              <div className="mt-4 text-[10px] text-muted-foreground/50 uppercase tracking-wider">Or try a prompt:</div>
              <div className="grid grid-cols-1 gap-1.5 max-w-md w-full">
                {SUGGESTED_PROMPTS.slice(0, 4).map((p, i) => (
                  <button key={i} onClick={() => {
                    createConversation.mutate({ data: { title: p.slice(0, 40) + "..." } }, { onSuccess: (c) => setSelected(c.id) });
                  }} className="text-left text-[10px] text-muted-foreground hover:text-foreground px-3 py-2 rounded-sm bg-card border border-border hover:border-primary/30 transition-colors">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
