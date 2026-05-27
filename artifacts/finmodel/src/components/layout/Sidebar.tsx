import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard", path: "/", icon: "▦" },
  { label: "Terminal", path: "/terminal", icon: "◈" },
  { label: "Models", path: "/models", icon: "⊞" },
  { label: "Datasets", path: "/datasets", icon: "⊟" },
  { label: "Portfolios", path: "/portfolios", icon: "◉" },
  { label: "Scenarios", path: "/scenarios", icon: "⊿" },
  { label: "Monte Carlo", path: "/simulations", icon: "∿" },
  { label: "Transcripts", path: "/transcripts", icon: "≡" },
  { label: "Memos", path: "/memos", icon: "⊡" },
  { label: "KPIs", path: "/kpis", icon: "▲" },
  { label: "Macro", path: "/macro", icon: "⊕" },
  { label: "Risk", path: "/risk", icon: "⊗" },
  { label: "Ratios", path: "/ratios", icon: "∑" },
  { label: "SEC", path: "/sec", icon: "⊙" },
  { label: "Watchlist", path: "/watchlist", icon: "◎" },
  { label: "Prompts", path: "/prompts", icon: "⊶" },
  { label: "Workspaces", path: "/workspaces", icon: "⊠" },
  { label: "Alerts", path: "/alerts", icon: "⊳" },
  { label: "Audit", path: "/audit", icon: "⊞" },
  { label: "AI Assistant", path: "/ai", icon: "⟡" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-52 shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col h-screen sticky top-0">
      <div className="px-4 py-3 border-b border-sidebar-border">
        <div className="text-sm font-bold tracking-widest text-primary uppercase">FinModel Pro</div>
        <div className="text-[10px] text-muted-foreground mt-0.5 tracking-wider">FINANCIAL INTELLIGENCE PLATFORM</div>
      </div>
      <nav className="flex-1 overflow-y-auto py-2 scrollbar-none">
        {NAV.map((item) => {
          const active = location === item.path || (item.path !== "/" && location.startsWith(item.path));
          return (
            <Link key={item.path} href={item.path}>
              <div
                className={cn(
                  "flex items-center gap-2.5 px-4 py-1.5 text-xs cursor-pointer transition-colors",
                  active
                    ? "bg-primary/10 text-primary border-l-2 border-primary"
                    : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent border-l-2 border-transparent"
                )}
              >
                <span className="text-sm w-4 text-center shrink-0 font-mono">{item.icon}</span>
                <span className="tracking-wide">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-2 border-t border-sidebar-border">
        <div className="text-[10px] text-muted-foreground/50 tracking-wider">v1.0.0 · PRODUCTION</div>
      </div>
    </aside>
  );
}
