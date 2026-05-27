import { useState } from "react";
import { useListRiskAnalyses, useCreateRiskAnalysis, useListModels } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from "recharts";

const TYPE_COLORS: Record<string, string> = {
  market: "text-blue-400 bg-blue-400/10",
  credit: "text-red-400 bg-red-400/10",
  liquidity: "text-amber-400 bg-amber-400/10",
  operational: "text-purple-400 bg-purple-400/10",
  concentration: "text-emerald-400 bg-emerald-400/10",
};

export default function Risk() {
  const { data: analyses } = useListRiskAnalyses();
  const { data: models } = useListModels();
  const createRiskAnalysis = useCreateRiskAnalysis();
  const [showNew, setShowNew] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "", riskType: "market", modelId: "",
    beta: "1.0", volatility: "0.15", leverage: "2.0", concentration: "0.3",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createRiskAnalysis.mutate({
      data: {
        name: form.name,
        riskType: form.riskType as "market" | "credit" | "liquidity" | "operational" | "concentration",
        modelId: form.modelId ? Number(form.modelId) : undefined,
        inputs: {
          beta: Number(form.beta),
          volatility: Number(form.volatility),
          leverage: Number(form.leverage),
          concentration: Number(form.concentration),
        },
      }
    }, { onSuccess: (r) => { setShowNew(false); setSelected(r.id); } });
  };

  const selectedAnalysis = (analyses ?? []).find(a => a.id === selected);
  const metrics = selectedAnalysis?.metrics as Record<string, number> | undefined;
  const radarData = metrics ? [
    { subject: "Beta", value: Math.min((metrics["beta"] ?? 0) * 50, 100) },
    { subject: "Volatility", value: Math.min((metrics["volatility"] ?? 0) * 200, 100) },
    { subject: "Leverage", value: Math.min((metrics["leverage"] ?? 0) * 15, 100) },
    { subject: "Concentration", value: Math.min((metrics["concentration"] ?? 0) * 100, 100) },
    { subject: "Liquidity", value: 40 },
  ] : [];

  return (
    <div>
      <PageHeader
        title="Risk Analysis"
        description="Market, credit, liquidity, operational, and concentration risk assessment"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + Run Analysis
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4">
            <div className="text-xs font-bold tracking-wider uppercase mb-3">New Risk Analysis</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
              <input required placeholder="Analysis Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <select value={form.riskType} onChange={e => setForm(f => ({ ...f, riskType: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                {["market", "credit", "liquidity", "operational", "concentration"].map(t => <option key={t}>{t}</option>)}
              </select>
              <select value={form.modelId} onChange={e => setForm(f => ({ ...f, modelId: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                <option value="">No linked model</option>
                {(models ?? []).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: "beta", label: "Beta" },
                { key: "volatility", label: "Volatility (annual)" },
                { key: "leverage", label: "Financial Leverage" },
                { key: "concentration", label: "Concentration (0-1)" },
              ].map(inp => (
                <div key={inp.key}>
                  <label className="text-[10px] text-muted-foreground uppercase tracking-wider">{inp.label}</label>
                  <input type="number" step="0.01" value={(form as Record<string, string>)[inp.key]}
                    onChange={e => setForm(f => ({ ...f, [inp.key]: e.target.value }))}
                    className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-3">
              <button type="submit" disabled={createRiskAnalysis.isPending} className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">
                {createRiskAnalysis.isPending ? "Analyzing..." : "Run Analysis"}
              </button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-1 bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Analyses</div>
            <div className="divide-y divide-border">
              {(analyses ?? []).map(a => (
                <div key={a.id}
                  onClick={() => setSelected(selected === a.id ? null : a.id)}
                  className={`p-3 cursor-pointer transition-colors ${selected === a.id ? "bg-primary/5 border-l-2 border-primary" : "hover:bg-muted/20 border-l-2 border-transparent"}`}>
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-medium">{a.name}</div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${TYPE_COLORS[a.riskType] ?? "text-muted-foreground bg-muted"}`}>{a.riskType}</span>
                  </div>
                  {a.riskScore !== null && a.riskScore !== undefined && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="text-[10px] text-muted-foreground">Risk Score</div>
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-1.5 rounded-full ${a.riskScore > 7 ? "bg-red-400" : a.riskScore > 4 ? "bg-amber-400" : "bg-emerald-400"}`}
                          style={{ width: `${(a.riskScore / 10) * 100}%` }} />
                      </div>
                      <div className="text-xs font-mono font-bold">{a.riskScore.toFixed(1)}</div>
                    </div>
                  )}
                </div>
              ))}
              {(analyses ?? []).length === 0 && (
                <div className="text-xs text-muted-foreground/50 text-center py-8">No analyses yet</div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedAnalysis ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-card border border-border rounded-sm p-4">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Risk Profile</div>
                    <ResponsiveContainer width="100%" height={200}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="hsl(215 32% 17%)" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "#64748b" }} />
                        <Radar dataKey="value" stroke="hsl(217 91% 60%)" fill="hsl(217 91% 60%)" fillOpacity={0.15} />
                        <Tooltip contentStyle={{ background: "hsl(222 47% 13%)", border: "1px solid hsl(215 32% 17%)", fontSize: "11px" }} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="bg-card border border-border rounded-sm p-4">
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Key Metrics</div>
                    <div className="space-y-2">
                      {metrics && Object.entries(metrics).map(([k, v]) => (
                        <div key={k} className="flex justify-between">
                          <span className="text-xs text-muted-foreground capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                          <span className="text-xs font-mono font-bold">{typeof v === "number" ? v.toFixed(3) : String(v)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-sm p-4">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Findings</div>
                  <div className="space-y-2">
                    {(selectedAnalysis.findings as string[]).map((f, i) => (
                      <div key={i} className="flex gap-2 text-xs">
                        <span className="text-amber-400 shrink-0 mt-0.5">⚠</span>
                        <span className="text-foreground">{f}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-card border border-border rounded-sm flex items-center justify-center h-64 text-xs text-muted-foreground/50">
                Select an analysis to view details
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
