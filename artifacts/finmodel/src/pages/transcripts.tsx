import { useState, useRef } from "react";
import { useListTranscripts, useCreateTranscript } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

export default function Transcripts() {
  const { data: transcripts } = useListTranscripts();
  const createTranscript = useCreateTranscript();
  const [showNew, setShowNew] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [analysisType, setAnalysisType] = useState("summary");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const [form, setForm] = useState({ ticker: "", companyName: "", quarter: "Q4", year: "2024", content: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createTranscript.mutate({
      data: {
        ticker: form.ticker,
        companyName: form.companyName,
        quarter: form.quarter,
        year: Number(form.year),
        content: form.content,
      }
    }, {
      onSuccess: (t) => {
        setShowNew(false);
        setSelected(t.id);
        setForm({ ticker: "", companyName: "", quarter: "Q4", year: "2024", content: "" });
      }
    });
  };

  const handleAnalyze = async (id: number) => {
    if (isStreaming) { abortRef.current?.abort(); return; }
    setStreamingText("");
    setIsStreaming(true);
    abortRef.current = new AbortController();
    try {
      const res = await fetch(`/api/transcripts/${id}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisType }),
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
          try { const p = JSON.parse(data); if (p.text) setStreamingText(t => t + p.text); } catch { /* skip */ }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    } finally { setIsStreaming(false); }
  };

  const selectedTranscript = (transcripts ?? []).find(t => t.id === selected);

  return (
    <div>
      <PageHeader
        title="Earnings Call Analysis"
        description="AI-powered transcript analysis for sentiment, guidance, risks, and key topics"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + Add Transcript
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input required placeholder="Ticker" value={form.ticker} onChange={e => setForm(f => ({ ...f, ticker: e.target.value.toUpperCase() }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary font-mono" />
              <input required placeholder="Company Name" value={form.companyName} onChange={e => setForm(f => ({ ...f, companyName: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <select value={form.quarter} onChange={e => setForm(f => ({ ...f, quarter: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                {["Q1", "Q2", "Q3", "Q4"].map(q => <option key={q}>{q}</option>)}
              </select>
              <input type="number" required placeholder="Year" value={form.year} onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            </div>
            <textarea required placeholder="Paste earnings call transcript here..." value={form.content}
              onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
              className="w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary h-32 resize-none" />
            <div className="flex gap-2">
              <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Save</button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <div className="bg-card border border-border rounded-sm">
              <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Transcripts</div>
              <div className="divide-y divide-border">
                {(transcripts ?? []).map(t => (
                  <div key={t.id} onClick={() => setSelected(t.id)}
                    className={`p-3 cursor-pointer transition-colors ${selected === t.id ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/20 border-l-2 border-transparent"}`}>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-primary font-mono text-xs">{t.ticker}</span>
                      <span className="text-[10px] bg-muted px-1.5 py-0.5 rounded-sm">{t.quarter} {t.year}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">{t.companyName}</div>
                    {t.sentiment && (
                      <div className={`text-[10px] mt-1 ${t.sentiment === "positive" ? "text-emerald-400" : t.sentiment === "negative" ? "text-red-400" : "text-muted-foreground"}`}>
                        {t.sentiment}
                      </div>
                    )}
                  </div>
                ))}
                {(transcripts ?? []).length === 0 && <div className="text-xs text-muted-foreground/50 text-center py-6">No transcripts yet</div>}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-3">
            {selectedTranscript && (
              <>
                <div className="bg-card border border-border rounded-sm">
                  <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                    <span className="text-[10px] tracking-widest uppercase text-muted-foreground">
                      {selectedTranscript.ticker} · {selectedTranscript.quarter} {selectedTranscript.year}
                    </span>
                    <div className="flex gap-1">
                      {["summary", "sentiment", "key_topics", "guidance", "risks"].map(t => (
                        <button key={t} onClick={() => setAnalysisType(t)}
                          className={`text-[9px] px-2 py-1 rounded-sm capitalize ${analysisType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                          {t.replace(/_/g, " ")}
                        </button>
                      ))}
                      <button onClick={() => handleAnalyze(selectedTranscript.id)}
                        className={`text-[9px] px-3 py-1 rounded-sm ml-2 ${isStreaming ? "bg-amber-500/10 text-amber-400" : "bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20"}`}>
                        {isStreaming ? "Stop" : "Analyze"}
                      </button>
                    </div>
                  </div>
                  <div className="p-4 max-h-80 overflow-y-auto">
                    {streamingText ? (
                      <div className="text-xs leading-relaxed whitespace-pre-wrap">{streamingText}</div>
                    ) : (
                      <div className="text-xs text-muted-foreground/50 text-center py-8">Select an analysis type and click Analyze</div>
                    )}
                  </div>
                </div>
                <div className="bg-card border border-border rounded-sm p-4">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">Transcript Preview</div>
                  <div className="text-xs text-muted-foreground leading-relaxed max-h-32 overflow-y-auto font-mono">
                    {selectedTranscript.content.substring(0, 500)}...
                  </div>
                </div>
              </>
            )}
            {!selectedTranscript && (
              <div className="bg-card border border-border rounded-sm flex items-center justify-center h-64 text-xs text-muted-foreground/50">
                Select a transcript to analyze
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
