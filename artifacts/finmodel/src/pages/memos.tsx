import { useState, useRef } from "react";
import { useListMemos, useCreateMemo, useUpdateMemo, useDeleteMemo, useGetMemo, useListModels } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const STATUS_COLORS: Record<string, string> = {
  draft: "text-amber-400 bg-amber-400/10",
  review: "text-blue-400 bg-blue-400/10",
  final: "text-emerald-400 bg-emerald-400/10",
};
const TYPE_COLORS: Record<string, string> = {
  investment_memo: "text-blue-400 bg-blue-400/10",
  pitch_deck: "text-purple-400 bg-purple-400/10",
  ic_memo: "text-amber-400 bg-amber-400/10",
  research_note: "text-emerald-400 bg-emerald-400/10",
};

const SECTIONS = ["executive_summary", "investment_thesis", "business_overview", "financial_analysis", "valuation", "risks", "conclusion"];

function MemoEditor({ id }: { id: number }) {
  const { data: memo } = useGetMemo(id);
  const updateMemo = useUpdateMemo();
  const [content, setContent] = useState("");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [section, setSection] = useState("executive_summary");
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = async () => {
    if (isStreaming) { abortRef.current?.abort(); return; }
    setStreamingText("");
    setIsStreaming(true);
    abortRef.current = new AbortController();
    let full = "";
    try {
      const res = await fetch(`/api/memos/${id}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, context: memo?.ticker ? `Company: ${memo.ticker} - ${memo.companyName}` : undefined }),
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
      if (full) setContent(c => c + (c ? "\n\n" : "") + `## ${section.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase())}\n\n${full}`);
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    } finally { setIsStreaming(false); setStreamingText(""); }
  };

  if (!memo) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold">{memo.title}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${TYPE_COLORS[memo.type] ?? "text-muted-foreground bg-muted"}`}>{memo.type.replace(/_/g, " ")}</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${STATUS_COLORS[memo.status] ?? "text-muted-foreground bg-muted"}`}>{memo.status}</span>
            {memo.ticker && <span className="text-xs font-mono text-primary font-bold">{memo.ticker}</span>}
          </div>
        </div>
        <div className="flex gap-1">
          {["draft", "review", "final"].map(s => (
            <button key={s} onClick={() => updateMemo.mutate({ id, data: { status: s as "draft" | "review" | "final" } })}
              className={`text-[10px] px-2 py-1 rounded-sm capitalize ${memo.status === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-sm p-3">
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">AI-Generate Section</div>
        <div className="flex gap-2">
          <select value={section} onChange={e => setSection(e.target.value)}
            className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary capitalize">
            {SECTIONS.map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
          </select>
          <button onClick={handleGenerate} className={`text-xs px-4 py-2 rounded-sm ${isStreaming ? "bg-amber-500/10 text-amber-400" : "bg-primary text-primary-foreground hover:bg-primary/90"}`}>
            {isStreaming ? "Stop" : "Generate"}
          </button>
        </div>
        {streamingText && (
          <div className="mt-2 text-xs leading-relaxed text-muted-foreground p-2 bg-background/50 rounded-sm border border-border max-h-32 overflow-y-auto">
            {streamingText}
          </div>
        )}
      </div>

      <textarea
        value={content || memo.content}
        onChange={e => setContent(e.target.value)}
        className="w-full bg-card border border-border rounded-sm px-4 py-3 text-xs outline-none focus:border-primary font-mono leading-relaxed"
        style={{ minHeight: "400px", resize: "vertical" }}
        placeholder="Start writing your memo here, or use AI to generate sections..."
      />
      <button
        onClick={() => updateMemo.mutate({ id, data: { content: content || memo.content } })}
        disabled={updateMemo.isPending}
        className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
        Save
      </button>
    </div>
  );
}

export default function Memos() {
  const { data: memos } = useListMemos();
  const { data: models } = useListModels();
  const createMemo = useCreateMemo();
  const deleteMemo = useDeleteMemo();
  const [selected, setSelected] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: "", type: "investment_memo", ticker: "", companyName: "", modelId: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMemo.mutate({
      data: {
        title: form.title,
        type: form.type as "investment_memo" | "pitch_deck" | "ic_memo" | "research_note",
        ticker: form.ticker || undefined,
        companyName: form.companyName || undefined,
        modelId: form.modelId ? Number(form.modelId) : undefined,
      }
    }, { onSuccess: (m) => { setShowNew(false); setSelected(m.id); } });
  };

  return (
    <div>
      <PageHeader
        title="Investment Memos & Pitch Decks"
        description="AI-assisted investment memos, IC memos, pitch decks, and research notes"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Memo
          </button>
        }
      />
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="lg:col-span-1">
            {showNew && (
              <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-3 mb-3 space-y-2">
                <input required placeholder="Memo Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                  {["investment_memo", "pitch_deck", "ic_memo", "research_note"].map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
                </select>
                <input placeholder="Ticker (optional)" value={form.ticker} onChange={e => setForm(f => ({ ...f, ticker: e.target.value.toUpperCase() }))}
                  className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary font-mono" />
                <input placeholder="Company Name" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                  className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
                <select value={form.modelId} onChange={e => setForm(f => ({ ...f, modelId: e.target.value }))}
                  className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                  <option value="">No linked model</option>
                  {(models ?? []).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 text-xs py-2 bg-primary text-primary-foreground rounded-sm">Create</button>
                  <button type="button" onClick={() => setShowNew(false)} className="text-xs px-3 py-2 bg-secondary rounded-sm">Cancel</button>
                </div>
              </form>
            )}
            <div className="bg-card border border-border rounded-sm">
              <div className="px-3 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Memos ({(memos ?? []).length})</div>
              <div className="divide-y divide-border max-h-[600px] overflow-y-auto">
                {(memos ?? []).map(m => (
                  <div key={m.id} onClick={() => setSelected(m.id)}
                    className={`p-3 cursor-pointer transition-colors ${selected === m.id ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/20 border-l-2 border-transparent"}`}>
                    <div className="flex items-start justify-between gap-1">
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium truncate">{m.title}</div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className={`text-[9px] px-1 py-0.5 rounded-sm ${STATUS_COLORS[m.status] ?? "text-muted-foreground bg-muted"}`}>{m.status}</span>
                          {m.ticker && <span className="text-[10px] font-mono text-primary">{m.ticker}</span>}
                        </div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); deleteMemo.mutate({ id: m.id }); }}
                        className="text-[10px] text-red-400/30 hover:text-red-400 shrink-0">✕</button>
                    </div>
                  </div>
                ))}
                {(memos ?? []).length === 0 && <div className="text-xs text-muted-foreground/50 text-center py-6">No memos yet</div>}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {selected ? (
              <MemoEditor id={selected} />
            ) : (
              <div className="bg-card border border-border rounded-sm flex items-center justify-center h-64 text-xs text-muted-foreground/50">
                Select a memo to edit or create a new one
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
