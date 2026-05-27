import { useState } from "react";
import { useListKpis, useCreateKpi, useUpdateKpi, useDeleteKpi } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const TREND_ICON = { up: "▲", down: "▼", flat: "◆" };
const TREND_COLOR = { up: "text-emerald-400", down: "text-red-400", flat: "text-muted-foreground" };

export default function KPIs() {
  const { data: kpis } = useListKpis();
  const createKpi = useCreateKpi();
  const updateKpi = useUpdateKpi();
  const deleteKpi = useDeleteKpi();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", category: "Revenue", value: "", target: "", unit: "$", ticker: "" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createKpi.mutate({
      data: {
        name: form.name,
        category: form.category,
        value: form.value ? Number(form.value) : undefined,
        target: form.target ? Number(form.target) : undefined,
        unit: form.unit,
        ticker: form.ticker || undefined,
      }
    });
    setShowNew(false);
    setForm({ name: "", category: "Revenue", value: "", target: "", unit: "$", ticker: "" });
  };

  const categories = [...new Set((kpis ?? []).map(k => k.category))];

  return (
    <div>
      <PageHeader
        title="KPI Monitor"
        description="Track key performance indicators with trend analysis and targets"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + Add KPI
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 grid grid-cols-2 md:grid-cols-6 gap-3">
            <input required placeholder="KPI Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="md:col-span-2 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input placeholder="Category" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input type="number" placeholder="Current Value" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input type="number" placeholder="Target" value={form.target} onChange={e => setForm(f => ({ ...f, target: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input placeholder="Unit ($, %, x)" value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <div className="md:col-span-6 flex gap-2">
              <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Add KPI</button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        {categories.map(cat => (
          <div key={cat} className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">{cat}</div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-0 divide-x divide-border">
              {(kpis ?? []).filter(k => k.category === cat).map(kpi => {
                const pct = kpi.value !== null && kpi.value !== undefined && kpi.target ? (kpi.value / kpi.target) * 100 : null;
                return (
                  <div key={kpi.id} className="p-4 border-b border-border">
                    <div className="flex justify-between items-start">
                      <div className="text-xs text-muted-foreground">{kpi.name}</div>
                      <div className="flex items-center gap-1">
                        <span className={`text-xs ${TREND_COLOR[kpi.trend as keyof typeof TREND_COLOR] ?? "text-muted-foreground"}`}>
                          {TREND_ICON[kpi.trend as keyof typeof TREND_ICON] ?? "◆"}
                        </span>
                        <button onClick={() => deleteKpi.mutate({ id: kpi.id })} className="text-[10px] text-muted-foreground/30 hover:text-red-400 ml-1">✕</button>
                      </div>
                    </div>
                    <div className="text-2xl font-bold font-mono mt-1 tabular-nums">
                      {kpi.unit === "$" && "$"}{kpi.value !== null && kpi.value !== undefined ? kpi.value.toLocaleString() : "—"}{kpi.unit !== "$" && ` ${kpi.unit}`}
                    </div>
                    {kpi.target && (
                      <>
                        <div className="text-[10px] text-muted-foreground mt-1">Target: {kpi.unit === "$" && "$"}{kpi.target.toLocaleString()}{kpi.unit !== "$" && ` ${kpi.unit}`}</div>
                        <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-1 rounded-full transition-all ${(pct ?? 0) >= 100 ? "bg-emerald-400" : (pct ?? 0) >= 70 ? "bg-primary" : "bg-amber-400"}`}
                            style={{ width: `${Math.min(pct ?? 0, 100)}%` }}
                          />
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">{pct ? pct.toFixed(0) : 0}% of target</div>
                      </>
                    )}
                    {kpi.changePercent !== null && kpi.changePercent !== undefined && (
                      <div className={`text-[10px] mt-1 ${kpi.changePercent >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {kpi.changePercent >= 0 ? "+" : ""}{kpi.changePercent.toFixed(1)}% change
                      </div>
                    )}
                    <div className="flex gap-1 mt-2">
                      {["up", "flat", "down"].map(t => (
                        <button key={t} onClick={() => updateKpi.mutate({ id: kpi.id, data: { trend: t as "up" | "down" | "flat" } })}
                          className={`text-[10px] px-2 py-0.5 rounded-sm transition-colors ${kpi.trend === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                          {TREND_ICON[t as keyof typeof TREND_ICON]}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {(kpis ?? []).length === 0 && (
          <div className="bg-card border border-border rounded-sm text-xs text-muted-foreground/50 text-center py-12">
            No KPIs tracked yet. Add your first metric above.
          </div>
        )}
      </div>
    </div>
  );
}
