import { useState, useRef } from "react";
import { useSearchSecFilings, useListSavedSecAnalyses } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

export default function SEC() {
  const [query, setQuery] = useState("");
  const [formType, setFormType] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [analysisType, setAnalysisType] = useState("summary");
  const [streamingText, setStreamingText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const { data: filings } = useSearchSecFilings(
    { query, formType: formType || undefined },
    { query: { enabled: submitted && !!query, queryKey: [] as unknown[] } }
  );
  const { data: savedAnalyses } = useListSavedSecAnalyses();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const handleAnalyze = async (filingId: string) => {
    if (isStreaming) {
      abortRef.current?.abort();
      return;
    }
    setStreamingText("");
    setIsStreaming(true);
    abortRef.current = new AbortController();

    try {
      const res = await fetch(`/api/sec/filings/${filingId}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysisType, ticker: query.toUpperCase() }),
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
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) setStreamingText(t => t + parsed.text);
          } catch { /* skip */ }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") console.error(err);
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div>
      <PageHeader title="SEC Research" description="Search SEC EDGAR filings and run AI-powered analysis" />
      <div className="p-6 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            placeholder="Search by company or ticker..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="flex-1 bg-card border border-border rounded-sm px-4 py-2 text-xs outline-none focus:border-primary"
          />
          <select value={formType} onChange={e => setFormType(e.target.value)}
            className="bg-card border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
            <option value="">All Form Types</option>
            {["10-K", "10-Q", "8-K", "S-1", "DEF 14A"].map(f => <option key={f}>{f}</option>)}
          </select>
          <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">Search</button>
        </form>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="bg-card border border-border rounded-sm mb-3">
              <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Analysis Type</div>
              <div className="flex gap-1 p-3 flex-wrap">
                {["summary", "risks", "financials", "valuation_inputs"].map(t => (
                  <button key={t} onClick={() => setAnalysisType(t)}
                    className={`text-[10px] px-3 py-1.5 rounded-sm capitalize tracking-wider transition-colors ${analysisType === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
                    {t.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
            </div>

            {filings && filings.length > 0 && (
              <div className="bg-card border border-border rounded-sm">
                <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
                  Results ({filings.length})
                </div>
                <div className="divide-y divide-border">
                  {filings.map(f => (
                    <div key={f.id} className="p-3 hover:bg-muted/20">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-bold text-primary font-mono">{f.ticker ?? "—"}</span>
                            <span className="text-[10px] px-1.5 py-0.5 bg-muted rounded-sm text-muted-foreground">{f.formType}</span>
                            <span className="text-[10px] text-muted-foreground">{f.filingDate}</span>
                          </div>
                          <div className="text-xs font-medium">{f.companyName}</div>
                          <div className="text-[10px] text-muted-foreground mt-0.5">{f.description}</div>
                        </div>
                        <button onClick={() => handleAnalyze(f.id)}
                          className="text-[10px] px-2 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-sm hover:bg-primary/20 shrink-0">
                          {isStreaming ? "Stop" : "Analyze"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {submitted && (!filings || filings.length === 0) && (
              <div className="text-xs text-muted-foreground/50 text-center py-8">No filings found for "{query}"</div>
            )}
          </div>

          <div className="bg-card border border-border rounded-sm flex flex-col" style={{ minHeight: "400px" }}>
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground flex items-center gap-2">
              AI Analysis
              {isStreaming && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
            </div>
            <div className="flex-1 p-4 overflow-y-auto">
              {streamingText ? (
                <div className="text-xs leading-relaxed text-foreground whitespace-pre-wrap">{streamingText}</div>
              ) : (
                <div className="text-xs text-muted-foreground/50 flex items-center justify-center h-full text-center">
                  Select a filing and click Analyze to get AI-powered insights
                </div>
              )}
            </div>
          </div>
        </div>

        {savedAnalyses && savedAnalyses.length > 0 && (
          <div className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Saved Analyses</div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {["Company", "Ticker", "Form", "Analysis", "Date"].map(h => (
                    <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {savedAnalyses.map(a => (
                  <tr key={a.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2 font-medium">{a.companyName}</td>
                    <td className="px-4 py-2 font-mono text-primary font-bold">{a.ticker}</td>
                    <td className="px-4 py-2"><span className="text-[10px] px-1.5 py-0.5 bg-muted rounded-sm">{a.formType}</span></td>
                    <td className="px-4 py-2 text-muted-foreground capitalize">{a.analysisType.replace(/_/g, " ")}</td>
                    <td className="px-4 py-2 font-mono text-muted-foreground">{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
