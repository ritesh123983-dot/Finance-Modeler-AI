import { useListMacroIndicators } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

export default function Macro() {
  const { data: indicators, isLoading } = useListMacroIndicators();

  const groups: Record<string, typeof indicators> = {};
  for (const ind of indicators ?? []) {
    const cat = ind.frequency;
    if (!groups[cat]) groups[cat] = [];
    groups[cat]!.push(ind);
  }

  return (
    <div>
      <PageHeader title="Macro Data" description="Economic indicators, central bank data, and market risk metrics" />
      <div className="p-6 space-y-4">
        {isLoading ? (
          <div className="text-xs text-center text-muted-foreground py-12">Loading macro data...</div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {(indicators ?? []).slice(0, 4).map(ind => (
                <div key={ind.id} className="bg-card border border-border rounded-sm p-4">
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{ind.name}</div>
                  <div className="text-2xl font-bold font-mono mt-1 tabular-nums">
                    {ind.value !== null && ind.value !== undefined ? ind.value.toFixed(2) : "—"}
                    <span className="text-sm font-normal ml-1 text-muted-foreground">{ind.unit}</span>
                  </div>
                  <div className={`text-xs font-mono mt-1 ${(ind.change ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {(ind.change ?? 0) >= 0 ? "+" : ""}{(ind.change ?? 0).toFixed(2)} vs prior
                  </div>
                  <div className="text-[10px] text-muted-foreground/50 mt-1">{ind.source} · {ind.frequency}</div>
                </div>
              ))}
            </div>

            {/* Full Table */}
            <div className="bg-card border border-border rounded-sm">
              <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">All Indicators</div>
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    {["Indicator", "Code", "Current", "Previous", "Change", "Unit", "Frequency", "Source", "Last Updated"].map(h => (
                      <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(indicators ?? []).map(ind => (
                    <tr key={ind.id} className="border-b border-border/50 hover:bg-muted/20">
                      <td className="px-4 py-2 font-medium">{ind.name}</td>
                      <td className="px-4 py-2 font-mono text-muted-foreground">{ind.code}</td>
                      <td className="px-4 py-2 font-mono font-bold">
                        {ind.value !== null && ind.value !== undefined ? ind.value.toFixed(2) : "—"}
                      </td>
                      <td className="px-4 py-2 font-mono text-muted-foreground">
                        {ind.previousValue !== null && ind.previousValue !== undefined ? ind.previousValue.toFixed(2) : "—"}
                      </td>
                      <td className={`px-4 py-2 font-mono ${(ind.change ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {(ind.change ?? 0) >= 0 ? "+" : ""}{(ind.change ?? 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-2 text-muted-foreground">{ind.unit}</td>
                      <td className="px-4 py-2 text-muted-foreground capitalize">{ind.frequency}</td>
                      <td className="px-4 py-2 text-muted-foreground">{ind.source}</td>
                      <td className="px-4 py-2 font-mono text-muted-foreground">
                        {new Date(ind.lastUpdated).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
