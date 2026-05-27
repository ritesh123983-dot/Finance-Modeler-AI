import { useState } from "react";
import { useListPortfolios, useCreatePortfolio, useDeletePortfolio, useListHoldings, useAddHolding, useGetPortfolioPerformance } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#06b6d4", "#84cc16"];

function PortfolioDetail({ id }: { id: number }) {
  const { data: holdings } = useListHoldings(id);
  const { data: perf } = useGetPortfolioPerformance(id);
  const addHolding = useAddHolding();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ ticker: "", companyName: "", shares: "", costBasis: "", currentPrice: "", sector: "" });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addHolding.mutate({
      id,
      data: {
        ticker: form.ticker,
        companyName: form.companyName,
        shares: Number(form.shares),
        costBasis: Number(form.costBasis),
        currentPrice: form.currentPrice ? Number(form.currentPrice) : undefined,
        sector: form.sector || undefined,
      }
    });
    setShowAdd(false);
    setForm({ ticker: "", companyName: "", shares: "", costBasis: "", currentPrice: "", sector: "" });
  };

  const sectorData = perf?.sectorAllocation
    ? Object.entries(perf.sectorAllocation).map(([name, value]) => ({ name, value: Number(value) }))
    : [];

  return (
    <div className="space-y-4">
      {perf && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "Total Value", value: `$${perf.totalValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
            { label: "Total Cost", value: `$${perf.totalCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}` },
            { label: "Gain/Loss", value: `$${perf.totalGainLoss.toFixed(0)}`, color: perf.totalGainLoss >= 0 ? "text-emerald-400" : "text-red-400" },
            { label: "Return", value: `${perf.totalGainLossPercent.toFixed(2)}%`, color: perf.totalGainLossPercent >= 0 ? "text-emerald-400" : "text-red-400" },
          ].map(m => (
            <div key={m.label} className="bg-muted/30 border border-border rounded-sm p-3">
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{m.label}</div>
              <div className={`text-lg font-bold font-mono mt-1 ${m.color ?? ""}`}>{m.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">Holdings</span>
            <button onClick={() => setShowAdd(!showAdd)} className="text-[10px] px-2 py-1 bg-secondary rounded-sm hover:bg-secondary/80">+ Add Holding</button>
          </div>
          {showAdd && (
            <form onSubmit={handleAdd} className="bg-muted/20 border border-border rounded-sm p-3 mb-3 grid grid-cols-2 md:grid-cols-3 gap-2">
              {["ticker", "companyName", "shares", "costBasis", "currentPrice", "sector"].map(k => (
                <input key={k} required={["ticker", "companyName", "shares", "costBasis"].includes(k)}
                  placeholder={k.replace(/([A-Z])/g, " $1").trim()}
                  value={(form as Record<string, string>)[k]}
                  onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
                  className="bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary"
                />
              ))}
              <div className="col-span-2 md:col-span-3 flex gap-2">
                <button type="submit" className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm">Add</button>
                <button type="button" onClick={() => setShowAdd(false)} className="text-xs px-3 py-1.5 bg-secondary rounded-sm">Cancel</button>
              </div>
            </form>
          )}
          <table className="w-full text-xs bg-card border border-border rounded-sm">
            <thead>
              <tr className="border-b border-border">
                {["Ticker", "Shares", "Cost Basis", "Current", "Gain/Loss", "Weight", "Sector"].map(h => (
                  <th key={h} className="text-left px-3 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(holdings ?? []).map(h => {
                const gl = ((h.currentPrice ?? h.costBasis) - h.costBasis) * h.shares;
                const glPct = h.costBasis > 0 ? ((h.currentPrice ?? h.costBasis) - h.costBasis) / h.costBasis * 100 : 0;
                return (
                  <tr key={h.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-3 py-2 font-bold text-primary font-mono">{h.ticker}</td>
                    <td className="px-3 py-2 font-mono">{h.shares.toLocaleString()}</td>
                    <td className="px-3 py-2 font-mono">${h.costBasis.toFixed(2)}</td>
                    <td className="px-3 py-2 font-mono">{h.currentPrice ? `$${h.currentPrice.toFixed(2)}` : "—"}</td>
                    <td className={`px-3 py-2 font-mono ${gl >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      ${gl.toFixed(0)} ({glPct.toFixed(1)}%)
                    </td>
                    <td className="px-3 py-2 font-mono text-muted-foreground">—</td>
                    <td className="px-3 py-2 text-muted-foreground">{h.sector ?? "—"}</td>
                  </tr>
                );
              })}
              {(holdings ?? []).length === 0 && (
                <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground/50">No holdings</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {sectorData.length > 0 && (
          <div className="bg-card border border-border rounded-sm p-4">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-3">Sector Allocation</div>
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={sectorData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value">
                  {sectorData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v: number) => `$${v.toFixed(0)}`} contentStyle={{ background: "hsl(222 47% 13%)", border: "1px solid hsl(215 32% 17%)", borderRadius: "2px", fontSize: "11px" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1 mt-2">
              {sectorData.map((s, i) => (
                <div key={s.name} className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="font-mono">${s.value.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Portfolios() {
  const { data: portfolios } = useListPortfolios();
  const createPortfolio = useCreatePortfolio();
  const deletePortfolio = useDeletePortfolio();
  const [selected, setSelected] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", currency: "USD" });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createPortfolio.mutate({ data: form }, { onSuccess: (p) => { setShowNew(false); setSelected(p.id); } });
  };

  return (
    <div>
      <PageHeader
        title="Portfolio Management"
        description="Track holdings, performance, and sector allocation"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Portfolio
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 flex gap-3">
            <input required placeholder="Portfolio Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <input placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <select value={form.currency} onChange={e => setForm(f => ({ ...f, currency: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
              {["USD", "EUR", "GBP", "JPY"].map(c => <option key={c}>{c}</option>)}
            </select>
            <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Create</button>
            <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(portfolios ?? []).map(p => (
            <div key={p.id}
              onClick={() => setSelected(selected === p.id ? null : p.id)}
              className={`bg-card border rounded-sm p-4 cursor-pointer transition-colors ${selected === p.id ? "border-primary" : "border-border hover:border-primary/50"}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm font-semibold">{p.name}</div>
                  {p.description && <div className="text-xs text-muted-foreground mt-0.5">{p.description}</div>}
                </div>
                <button onClick={(e) => { e.stopPropagation(); deletePortfolio.mutate({ id: p.id }); }}
                  className="text-[10px] text-red-400 hover:text-red-300 px-1">✕</button>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Holdings</div>
                  <div className="text-lg font-bold font-mono">{p.holdingsCount}</div>
                </div>
                <div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Currency</div>
                  <div className="text-lg font-bold font-mono">{p.currency}</div>
                </div>
              </div>
            </div>
          ))}
          {(portfolios ?? []).length === 0 && (
            <div className="col-span-3 text-xs text-muted-foreground/50 text-center py-12">No portfolios yet. Create one to get started.</div>
          )}
        </div>

        {selected && <PortfolioDetail id={selected} />}
      </div>
    </div>
  );
}
