import { useState } from "react";
import { useListScenarios, useCreateScenario, useDeleteScenario, useListModels } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const SCENARIO_COLORS: Record<string, string> = {
  bull: "#10b981", base: "#3b82f6", bear: "#ef4444", stress: "#f59e0b", custom: "#8b5cf6",
};

export default function Scenarios() {
  const { data: scenarios } = useListScenarios();
  const { data: models } = useListModels();
  const createScenario = useCreateScenario();
  const deleteScenario = useDeleteScenario();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    name: "", scenarioType: "base", modelId: "",
    revenueGrowth: "0.10", margin: "0.20", exitMultiple: "10", description: "",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createScenario.mutate({
      data: {
        name: form.name,
        scenarioType: form.scenarioType as "base" | "bull" | "bear" | "stress" | "custom",
        modelId: form.modelId ? Number(form.modelId) : undefined,
        variables: {
          revenueGrowth: Number(form.revenueGrowth),
          margin: Number(form.margin),
          exitMultiple: Number(form.exitMultiple),
        },
        description: form.description,
      }
    });
    setShowNew(false);
  };

  const chartData = (scenarios ?? []).map(s => {
    const vars = (s.variables as Record<string, number>) ?? {};
    return {
      name: s.name,
      type: s.scenarioType,
      revenueGrowth: vars["revenueGrowth"] ? vars["revenueGrowth"] * 100 : 0,
      margin: vars["margin"] ? vars["margin"] * 100 : 0,
      exitMultiple: vars["exitMultiple"] ?? 0,
    };
  });

  return (
    <div>
      <PageHeader
        title="Scenario & Sensitivity Analysis"
        description="Bull/base/bear/stress scenarios with key driver comparisons"
        actions={
          <button onClick={() => setShowNew(true)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + New Scenario
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showNew && (
          <div className="bg-card border border-primary/30 rounded-sm p-4">
            <div className="text-xs font-bold tracking-wider uppercase mb-3">New Scenario</div>
            <form onSubmit={handleCreate} className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <input required placeholder="Scenario Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <select value={form.scenarioType} onChange={e => setForm(f => ({ ...f, scenarioType: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                {["base", "bull", "bear", "stress", "custom"].map(t => <option key={t}>{t}</option>)}
              </select>
              <select value={form.modelId} onChange={e => setForm(f => ({ ...f, modelId: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                <option value="">No linked model</option>
                {(models ?? []).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
              <input placeholder="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Revenue Growth</label>
                <input type="number" step="0.01" value={form.revenueGrowth} onChange={e => setForm(f => ({ ...f, revenueGrowth: e.target.value }))}
                  className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">EBITDA Margin</label>
                <input type="number" step="0.01" value={form.margin} onChange={e => setForm(f => ({ ...f, margin: e.target.value }))}
                  className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Exit Multiple (x)</label>
                <input type="number" step="0.5" value={form.exitMultiple} onChange={e => setForm(f => ({ ...f, exitMultiple: e.target.value }))}
                  className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              </div>
              <div className="flex items-end gap-2">
                <button type="submit" className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Create</button>
                <button type="button" onClick={() => setShowNew(false)} className="text-xs px-4 py-2 bg-secondary rounded-sm">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {chartData.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { key: "revenueGrowth", label: "Revenue Growth (%)", unit: "%" },
              { key: "margin", label: "EBITDA Margin (%)", unit: "%" },
              { key: "exitMultiple", label: "Exit Multiple (x)", unit: "x" },
            ].map(chart => (
              <div key={chart.key} className="bg-card border border-border rounded-sm p-4">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">{chart.label}</div>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#64748b" }} />
                    <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                    <Tooltip contentStyle={{ background: "hsl(222 47% 13%)", border: "1px solid hsl(215 32% 17%)", fontSize: "11px" }}
                      formatter={(v: number) => [`${v.toFixed(1)}${chart.unit}`]} />
                    <Bar dataKey={chart.key} radius={[2, 2, 0, 0]}>
                      {chartData.map((d, i) => <Cell key={i} fill={SCENARIO_COLORS[d.type] ?? "#3b82f6"} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        )}

        <div className="bg-card border border-border rounded-sm">
          <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Scenarios</div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Name", "Type", "Model", "Rev Growth", "Margin", "Exit Multiple", "Description", ""].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(scenarios ?? []).map(s => {
                const vars = (s.variables as Record<string, number>) ?? {};
                const model = (models ?? []).find(m => m.id === s.modelId);
                return (
                  <tr key={s.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2 font-medium">{s.name}</td>
                    <td className="px-4 py-2">
                      <span className="text-[10px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider" style={{ color: SCENARIO_COLORS[s.scenarioType], background: `${SCENARIO_COLORS[s.scenarioType]}18` }}>
                        {s.scenarioType}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{model?.name ?? "—"}</td>
                    <td className="px-4 py-2 font-mono">{vars["revenueGrowth"] ? `${(vars["revenueGrowth"] * 100).toFixed(1)}%` : "—"}</td>
                    <td className="px-4 py-2 font-mono">{vars["margin"] ? `${(vars["margin"] * 100).toFixed(1)}%` : "—"}</td>
                    <td className="px-4 py-2 font-mono">{vars["exitMultiple"] ? `${vars["exitMultiple"]}x` : "—"}</td>
                    <td className="px-4 py-2 text-muted-foreground">{s.description ?? "—"}</td>
                    <td className="px-4 py-2">
                      <button onClick={() => deleteScenario.mutate({ id: s.id })} className="text-[10px] text-red-400 hover:text-red-300">Delete</button>
                    </td>
                  </tr>
                );
              })}
              {(scenarios ?? []).length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground/50">No scenarios yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
