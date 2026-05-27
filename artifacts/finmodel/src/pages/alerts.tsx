import { useState } from "react";
import { useListAlerts, useCreateAlert, useUpdateAlert, useDeleteAlert } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

const TYPE_COLORS: Record<string, string> = {
  price_threshold: "text-blue-400 bg-blue-400/10",
  news: "text-amber-400 bg-amber-400/10",
  earnings: "text-purple-400 bg-purple-400/10",
  model_change: "text-emerald-400 bg-emerald-400/10",
  kpi_breach: "text-red-400 bg-red-400/10",
};

export default function Alerts() {
  const { data: alerts } = useListAlerts();
  const createAlert = useCreateAlert();
  const updateAlert = useUpdateAlert();
  const deleteAlert = useDeleteAlert();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "", type: "price_threshold", ticker: "",
    threshold: "", direction: "above",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createAlert.mutate({
      data: {
        name: form.name,
        type: form.type as "price_threshold" | "news" | "earnings" | "model_change" | "kpi_breach",
        ticker: form.ticker || undefined,
        condition: { threshold: Number(form.threshold), direction: form.direction },
      }
    });
    setShowNew(false);
    setForm({ name: "", type: "price_threshold", ticker: "", threshold: "", direction: "above" });
  };

  const active = (alerts ?? []).filter(a => a.isActive);
  const inactive = (alerts ?? []).filter(a => !a.isActive);

  return (
    <div>
      <PageHeader
        title="Alert System"
        description="Price thresholds, news alerts, earnings notifications, and KPI breach detection"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Alert
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <form onSubmit={handleCreate} className="bg-card border border-primary/30 rounded-sm p-4 grid grid-cols-2 md:grid-cols-5 gap-3">
            <input required placeholder="Alert Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="md:col-span-2 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
              {["price_threshold", "news", "earnings", "model_change", "kpi_breach"].map(t => (
                <option key={t} value={t}>{t.replace(/_/g, " ")}</option>
              ))}
            </select>
            <input placeholder="Ticker (optional)" value={form.ticker} onChange={e => setForm(f => ({ ...f, ticker: e.target.value.toUpperCase() }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary font-mono" />
            <input type="number" step="any" placeholder="Threshold" value={form.threshold} onChange={e => setForm(f => ({ ...f, threshold: e.target.value }))}
              className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
            <div className="md:col-span-5 flex gap-2">
              <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Create Alert</button>
              <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card border border-emerald-500/20 rounded-sm p-3 text-center">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Active Alerts</div>
            <div className="text-3xl font-bold font-mono text-emerald-400 mt-1">{active.length}</div>
          </div>
          <div className="bg-card border border-border rounded-sm p-3 text-center">
            <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Inactive</div>
            <div className="text-3xl font-bold font-mono text-muted-foreground mt-1">{inactive.length}</div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-sm">
          <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">All Alerts</div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Name", "Type", "Ticker", "Condition", "Status", "Last Triggered", ""].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(alerts ?? []).map(alert => {
                const cond = (alert.condition as Record<string, unknown>) ?? {};
                return (
                  <tr key={alert.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2 font-medium">{alert.name}</td>
                    <td className="px-4 py-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${TYPE_COLORS[alert.type] ?? "text-muted-foreground bg-muted"}`}>
                        {alert.type.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-mono font-bold text-primary">{alert.ticker ?? "—"}</td>
                    <td className="px-4 py-2 font-mono text-muted-foreground">
                      {cond["direction"] ? `${cond["direction"]} ${cond["threshold"]}` : JSON.stringify(cond).slice(0, 30)}
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => updateAlert.mutate({ id: alert.id, data: { isActive: !alert.isActive } })}
                        className={`text-[10px] px-2 py-0.5 rounded-sm transition-colors ${alert.isActive ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}>
                        {alert.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-4 py-2 font-mono text-muted-foreground">
                      {alert.lastTriggered ? new Date(alert.lastTriggered).toLocaleDateString() : "Never"}
                    </td>
                    <td className="px-4 py-2">
                      <button onClick={() => deleteAlert.mutate({ id: alert.id })} className="text-[10px] text-red-400 hover:text-red-300">Delete</button>
                    </td>
                  </tr>
                );
              })}
              {(alerts ?? []).length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground/50">No alerts configured</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
