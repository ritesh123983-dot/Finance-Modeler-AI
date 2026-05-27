import { useState } from "react";
import { useListRatioLibrary, useCreateRatio } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const CAT_COLORS: Record<string, string> = {
  valuation: "text-blue-400 bg-blue-400/10",
  profitability: "text-emerald-400 bg-emerald-400/10",
  liquidity: "text-amber-400 bg-amber-400/10",
  leverage: "text-red-400 bg-red-400/10",
  efficiency: "text-purple-400 bg-purple-400/10",
  custom: "text-muted-foreground bg-muted",
};

export default function Ratios() {
  const { data: ratios } = useListRatioLibrary();
  const createRatio = useCreateRatio();
  const [showNew, setShowNew] = useState(false);
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ name: "", category: "valuation", formula: "", description: "", benchmark: "" });

  const categories = ["all", "valuation", "profitability", "liquidity", "leverage", "efficiency", "custom"];
  const filtered = filter === "all" ? (ratios ?? []) : (ratios ?? []).filter(r => r.category === filter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createRatio.mutate({
      data: {
        name: form.name,
        category: form.category as "valuation" | "profitability" | "liquidity" | "leverage" | "efficiency" | "custom",
        formula: form.formula,
        description: form.description,
        benchmark: form.benchmark ? Number(form.benchmark) : undefined,
      }
    });
    setShowNew(false);
    setForm({ name: "", category: "valuation", formula: "", description: "", benchmark: "" });
  };

  return (
    <div>
      <PageHeader
        title="Financial Ratio Library"
        description="Pre-built and custom financial ratios with formulas and benchmarks"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + Custom Ratio
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 grid grid-cols-2 md:grid-cols-3 gap-3">
            <input required placeholder="Ratio Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
              {["valuation", "profitability", "liquidity", "leverage", "efficiency", "custom"].map(c => <option key={c}>{c}</option>)}
            </select>
            <input required placeholder="Formula (e.g. Net Income / Revenue)" value={form.formula} onChange={e => setForm(f => ({ ...f, formula: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input required placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input type="number" step="any" placeholder="Benchmark (optional)" value={form.benchmark} onChange={e => setForm(f => ({ ...f, benchmark: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <div className="flex gap-2 items-center">
              <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Add</button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="flex gap-1.5 flex-wrap">
          {categories.map(c => (
            <button key={c} onClick={() => setFilter(c)}
              className={`text-[10px] px-3 py-1 rounded-sm uppercase tracking-wider transition-colors ${filter === c ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(r => (
            <div key={r.id} className="bg-card border border-border rounded-sm p-4 hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${CAT_COLORS[r.category] ?? "text-muted-foreground bg-muted"}`}>{r.category}</span>
              </div>
              <div className="text-sm font-semibold">{r.name}</div>
              <div className="text-[10px] font-mono text-primary mt-1.5 bg-primary/5 px-2 py-1 rounded-sm border border-primary/20">
                {r.formula}
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{r.description}</p>
              {r.benchmark !== null && r.benchmark !== undefined && (
                <div className="mt-2 text-[10px] text-muted-foreground">
                  Benchmark: <span className="font-mono text-foreground">{r.benchmark}</span>
                </div>
              )}
              {r.tags && (r.tags as string[]).length > 0 && (
                <div className="mt-2 flex gap-1 flex-wrap">
                  {(r.tags as string[]).map(t => (
                    <span key={t} className="text-[9px] px-1.5 py-0.5 bg-muted rounded-sm text-muted-foreground uppercase tracking-wider">{t}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
