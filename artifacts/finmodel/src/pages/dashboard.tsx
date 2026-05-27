import { useGetDashboardStats, useGetWatchlist, useListMacroIndicators, useListAlerts } from "@workspace/api-client-react";
import { StatCard } from "@/components/ui/stat-card";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: stats } = useGetDashboardStats();
  const { data: watchlist } = useGetWatchlist();
  const { data: macro } = useListMacroIndicators();
  const { data: alerts } = useListAlerts();

  const activeAlerts = alerts?.filter(a => a.isActive) ?? [];
  const macroItems = (macro ?? []).slice(0, 6);
  const watchItems = (watchlist ?? []).slice(0, 8);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Real-time overview of your financial intelligence platform"
        actions={
          <div className="flex gap-2">
            <Link href="/models/new">
              <button className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 transition-colors">
                New Model
              </button>
            </Link>
            <Link href="/ai">
              <button className="text-xs px-3 py-1.5 bg-secondary text-secondary-foreground rounded-sm hover:bg-secondary/80 transition-colors">
                AI Assistant
              </button>
            </Link>
          </div>
        }
      />

      <div className="p-6 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <StatCard label="Total Models" value={stats?.totalModels ?? 0} />
          <StatCard label="Datasets" value={stats?.activeDatasets ?? 0} />
          <StatCard label="Watchlist" value={stats?.watchlistCount ?? 0} />
          <StatCard label="SEC Analyses" value={stats?.savedAnalyses ?? 0} />
          <StatCard label="Portfolios" value={stats?.portfolioCount ?? 0} />
          <StatCard label="Active Alerts" value={stats?.activeAlerts ?? 0} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Models by type */}
          <div className="lg:col-span-1 bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
              Models by Type
            </div>
            <div className="p-4 space-y-2">
              {stats?.modelsByType && Object.entries(stats.modelsByType).length > 0 ? (
                Object.entries(stats.modelsByType).map(([type, count]) => (
                  <div key={type} className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider">{type}</span>
                    <span className="text-xs font-mono font-bold text-primary">{String(count)}</span>
                  </div>
                ))
              ) : (
                <div className="text-xs text-muted-foreground/50 text-center py-4">No models yet</div>
              )}
            </div>
            <div className="px-4 pb-4">
              <Link href="/models">
                <button className="w-full text-xs text-center text-primary hover:underline">View All Models →</button>
              </Link>
            </div>
          </div>

          {/* Macro snapshot */}
          <div className="lg:col-span-2 bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border flex justify-between items-center">
              <span className="text-[10px] tracking-widest uppercase text-muted-foreground">Macro Indicators</span>
              <Link href="/macro"><span className="text-[10px] text-primary hover:underline cursor-pointer">View All</span></Link>
            </div>
            <div className="p-2">
              <div className="grid grid-cols-2 gap-1">
                {macroItems.map((m) => (
                  <div key={m.id} className="flex justify-between items-center px-2 py-1.5 rounded-sm hover:bg-muted/30">
                    <div>
                      <div className="text-[10px] text-muted-foreground">{m.name}</div>
                      <div className="text-xs font-mono font-bold">{m.value !== null && m.value !== undefined ? m.value.toFixed(2) : "N/A"} {m.unit}</div>
                    </div>
                    <div className={`text-xs font-mono ${(m.change ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {(m.change ?? 0) >= 0 ? "+" : ""}{(m.change ?? 0).toFixed(2)}
                    </div>
                  </div>
                ))}
                {macroItems.length === 0 && (
                  <div className="col-span-2 text-xs text-muted-foreground/50 text-center py-4">Loading macro data...</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Watchlist */}
          <div className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border flex justify-between items-center">
              <span className="text-[10px] tracking-widest uppercase text-muted-foreground">Watchlist</span>
              <Link href="/watchlist"><span className="text-[10px] text-primary hover:underline cursor-pointer">Manage</span></Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider">TICKER</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-normal tracking-wider">PRICE</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-normal tracking-wider">CHG%</th>
                    <th className="text-right px-4 py-2 text-muted-foreground font-normal tracking-wider">MKT CAP</th>
                  </tr>
                </thead>
                <tbody>
                  {watchItems.map((w) => (
                    <tr key={w.id} className="border-b border-border/50 hover:bg-muted/20">
                      <td className="px-4 py-1.5">
                        <Link href={`/terminal?ticker=${w.ticker}`}>
                          <span className="font-bold text-primary cursor-pointer hover:underline">{w.ticker}</span>
                        </Link>
                        <div className="text-muted-foreground text-[10px]">{w.companyName}</div>
                      </td>
                      <td className="px-4 py-1.5 text-right font-mono">{w.price ? `$${w.price.toFixed(2)}` : "—"}</td>
                      <td className={`px-4 py-1.5 text-right font-mono ${(w.changePercent ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                        {w.changePercent !== null && w.changePercent !== undefined ? `${w.changePercent >= 0 ? "+" : ""}${w.changePercent.toFixed(2)}%` : "—"}
                      </td>
                      <td className="px-4 py-1.5 text-right font-mono text-muted-foreground">
                        {w.marketCap ? `$${(w.marketCap / 1e9).toFixed(1)}B` : "—"}
                      </td>
                    </tr>
                  ))}
                  {watchItems.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-6 text-center text-muted-foreground/50">No items in watchlist</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-card border border-border rounded-sm">
            <div className="px-4 py-2 border-b border-border flex justify-between items-center">
              <span className="text-[10px] tracking-widest uppercase text-muted-foreground">Recent Activity</span>
              <Link href="/audit"><span className="text-[10px] text-primary hover:underline cursor-pointer">Audit Trail</span></Link>
            </div>
            <div className="p-2 space-y-1">
              {(stats?.recentActivity ?? []).slice(0, 8).map((a: {id: number; entityType: string; action: string; actor: string; createdAt: string}, i) => (
                <div key={i} className="flex items-center gap-3 px-2 py-1.5 text-xs rounded-sm hover:bg-muted/30">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${a.action === "created" ? "bg-emerald-400" : a.action === "deleted" ? "bg-red-400" : "bg-primary"}`} />
                  <span className="text-muted-foreground capitalize">{a.action}</span>
                  <span className="text-foreground">{a.entityType}</span>
                  <span className="ml-auto text-muted-foreground/50">{a.actor}</span>
                </div>
              ))}
              {(stats?.recentActivity ?? []).length === 0 && (
                <div className="text-xs text-muted-foreground/50 text-center py-8">No recent activity</div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="px-4 py-3 border-t border-border">
              <div className="text-[10px] text-muted-foreground tracking-wider uppercase mb-2">Quick Actions</div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: "New DCF", path: "/models/new" },
                  { label: "New LBO", path: "/models/new" },
                  { label: "SEC Search", path: "/sec" },
                  { label: "Add Ticker", path: "/watchlist" },
                  { label: "Run Sim", path: "/simulations" },
                  { label: "New Memo", path: "/memos" },
                ].map((action) => (
                  <Link key={action.label} href={action.path}>
                    <button className="w-full text-[10px] px-2 py-1.5 bg-secondary/50 hover:bg-secondary text-secondary-foreground rounded-sm transition-colors tracking-wide">
                      {action.label}
                    </button>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Active Alerts */}
        {activeAlerts.length > 0 && (
          <div className="bg-card border border-amber-500/30 rounded-sm">
            <div className="px-4 py-2 border-b border-amber-500/30 flex justify-between items-center">
              <span className="text-[10px] tracking-widest uppercase text-amber-400">Active Alerts ({activeAlerts.length})</span>
              <Link href="/alerts"><span className="text-[10px] text-primary hover:underline cursor-pointer">Manage</span></Link>
            </div>
            <div className="p-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
              {activeAlerts.slice(0, 6).map((a) => (
                <div key={a.id} className="flex items-center gap-2 px-2 py-1.5 text-xs bg-amber-500/5 border border-amber-500/20 rounded-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="text-foreground">{a.name}</span>
                  <span className="ml-auto text-[10px] text-muted-foreground uppercase tracking-wider">{a.type.replace(/_/g, " ")}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
