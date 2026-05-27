import { useState } from "react";
import { useRunMonteCarlo, useListSimulations } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

export default function Simulations() {
  const { data: simulations } = useListSimulations();
  const runMonteCarlo = useRunMonteCarlo();
  const [result, setResult] = useState<{
    mean: number; median: number; stdDev: number;
    p5: number; p25: number; p75: number; p95: number;
    distribution: number[];
  } | null>(null);
  const [form, setForm] = useState({
    iterations: "1000",
    outputMetric: "NPV",
    varMean: "100",
    varStd: "15",
    varMean2: "50",
    varStd2: "8",
  });

  const handleRun = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await runMonteCarlo.mutateAsync({
      data: {
        iterations: Number(form.iterations),
        outputMetric: form.outputMetric,
        variables: [
          { mean: Number(form.varMean), stdDev: Number(form.varStd), weight: 1 },
          { mean: Number(form.varMean2), stdDev: Number(form.varStd2), weight: 0.5 },
        ],
      }
    });
    setResult(res as typeof result);
  };

  const histogramData = (() => {
    if (!result?.distribution?.length) return [];
    const sorted = [...result.distribution].sort((a, b) => a - b);
    const min = sorted[0] ?? 0;
    const max = sorted[sorted.length - 1] ?? 1;
    const bins = 30;
    const binSize = (max - min) / bins;
    const counts: number[] = Array(bins).fill(0);
    for (const v of sorted) {
      const idx = Math.min(Math.floor((v - min) / binSize), bins - 1);
      counts[idx]!++;
    }
    return counts.map((count, i) => ({
      x: (min + i * binSize).toFixed(0),
      count,
    }));
  })();

  return (
    <div>
      <PageHeader title="Monte Carlo Simulations" description="Probabilistic modeling with distribution-based scenario analysis" />
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="bg-card border border-border rounded-sm p-4">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-4">Simulation Parameters</div>
            <form onSubmit={handleRun} className="space-y-3">
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Output Metric</label>
                <input value={form.outputMetric} onChange={e => setForm(f => ({ ...f, outputMetric: e.target.value }))}
                  className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary" />
              </div>
              <div>
                <label className="text-[10px] text-muted-foreground uppercase tracking-wider">Iterations</label>
                <select value={form.iterations} onChange={e => setForm(f => ({ ...f, iterations: e.target.value }))}
                  className="mt-1 w-full bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary">
                  {["100", "500", "1000", "5000", "10000"].map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
              <div className="border border-border rounded-sm p-3">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Variable 1 (Revenue Driver)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground">Mean</label>
                    <input type="number" value={form.varMean} onChange={e => setForm(f => ({ ...f, varMean: e.target.value }))}
                      className="mt-1 w-full bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Std Dev</label>
                    <input type="number" value={form.varStd} onChange={e => setForm(f => ({ ...f, varStd: e.target.value }))}
                      className="mt-1 w-full bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
                  </div>
                </div>
              </div>
              <div className="border border-border rounded-sm p-3">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-2">Variable 2 (Cost Driver)</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] text-muted-foreground">Mean</label>
                    <input type="number" value={form.varMean2} onChange={e => setForm(f => ({ ...f, varMean2: e.target.value }))}
                      className="mt-1 w-full bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Std Dev</label>
                    <input type="number" value={form.varStd2} onChange={e => setForm(f => ({ ...f, varStd2: e.target.value }))}
                      className="mt-1 w-full bg-background border border-border rounded-sm px-2 py-1.5 text-xs outline-none focus:border-primary" />
                  </div>
                </div>
              </div>
              <button type="submit" disabled={runMonteCarlo.isPending} className="w-full text-xs py-2 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
                {runMonteCarlo.isPending ? "Running..." : "Run Simulation"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {result && (
              <>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: "Mean", value: result.mean.toFixed(2) },
                    { label: "Median", value: result.median.toFixed(2) },
                    { label: "Std Dev", value: result.stdDev.toFixed(2) },
                    { label: "P5 / P95", value: `${result.p5.toFixed(1)} / ${result.p95.toFixed(1)}` },
                  ].map(m => (
                    <div key={m.label} className="bg-card border border-border rounded-sm p-3">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{m.label}</div>
                      <div className="text-sm font-bold font-mono mt-1">{m.value}</div>
                    </div>
                  ))}
                </div>
                <div className="bg-card border border-border rounded-sm p-4">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Probability Distribution</div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={histogramData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                      <XAxis dataKey="x" tick={{ fontSize: 9, fill: "#64748b" }} interval={4} />
                      <YAxis tick={{ fontSize: 9, fill: "#64748b" }} />
                      <Tooltip contentStyle={{ background: "hsl(222 47% 13%)", border: "1px solid hsl(215 32% 17%)", fontSize: "11px" }} />
                      <Bar dataKey="count" fill="hsl(217 91% 60%)" radius={[1, 1, 0, 0]} />
                      <ReferenceLine x={result.mean.toFixed(0)} stroke="#10b981" strokeDasharray="4 4" label={{ value: "Mean", fontSize: 9, fill: "#10b981" }} />
                    </BarChart>
                  </ResponsiveContainer>
                  <div className="mt-3 grid grid-cols-5 gap-1">
                    {[
                      { label: "P5", value: result.p5.toFixed(1), color: "text-red-400" },
                      { label: "P25", value: result.p25.toFixed(1), color: "text-amber-400" },
                      { label: "P50", value: result.median.toFixed(1), color: "text-foreground" },
                      { label: "P75", value: result.p75.toFixed(1), color: "text-emerald-400" },
                      { label: "P95", value: result.p95.toFixed(1), color: "text-blue-400" },
                    ].map(p => (
                      <div key={p.label} className="text-center">
                        <div className="text-[10px] text-muted-foreground">{p.label}</div>
                        <div className={`text-xs font-mono font-bold mt-0.5 ${p.color}`}>{p.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
            {!result && (
              <div className="bg-card border border-border rounded-sm flex items-center justify-center h-64 text-xs text-muted-foreground/50">
                Configure parameters and run a simulation to see results
              </div>
            )}
          </div>
        </div>

        {(simulations ?? []).length > 0 && (
          <div className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Past Simulations</div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border">
                  {["Metric", "Iterations", "Mean", "P5", "P95", "Date"].map(h => (
                    <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(simulations ?? []).map(s => (
                  <tr key={s.id} className="border-b border-border/50 hover:bg-muted/20">
                    <td className="px-4 py-2 font-medium">{s.outputMetric}</td>
                    <td className="px-4 py-2 font-mono">{s.iterations.toLocaleString()}</td>
                    <td className="px-4 py-2 font-mono">{Number(s.mean).toFixed(2)}</td>
                    <td className="px-4 py-2 font-mono text-red-400">{Number(s.p5).toFixed(2)}</td>
                    <td className="px-4 py-2 font-mono text-emerald-400">{Number(s.p95).toFixed(2)}</td>
                    <td className="px-4 py-2 font-mono text-muted-foreground">{new Date(s.createdAt).toLocaleDateString()}</td>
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
