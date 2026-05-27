import { useState } from "react";
import { useGetCompanySnapshot, useGetMarketQuote, useGetMarketNews, useAddWatchlistItem } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";

export default function Terminal() {
  const [ticker, setTicker] = useState("AAPL");
  const [search, setSearch] = useState("AAPL");

  const { data: snapshot, isLoading } = useGetCompanySnapshot(ticker);
  const { data: quote } = useGetMarketQuote({ ticker });
  const { data: news } = useGetMarketNews({ ticker, limit: 10 });
  const addToWatchlist = useAddWatchlistItem();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setTicker(search.toUpperCase().trim());
  };

  const handleAddWatchlist = () => {
    if (!snapshot) return;
    addToWatchlist.mutate({
      data: {
        ticker,
        companyName: snapshot.companyName,
        sector: snapshot.sector,
        price: snapshot.price,
        change: quote?.change,
        changePercent: quote?.changePercent,
        marketCap: snapshot.marketCap,
        peRatio: snapshot.peRatio ?? undefined,
        evEbitda: snapshot.evEbitda ?? undefined,
      }
    });
  };

  const metrics = snapshot ? [
    { label: "Price", value: `$${snapshot.price.toFixed(2)}` },
    { label: "Market Cap", value: snapshot.marketCap ? `$${(snapshot.marketCap / 1e9).toFixed(1)}B` : "—" },
    { label: "EV", value: snapshot.enterpriseValue ? `$${(snapshot.enterpriseValue / 1e9).toFixed(1)}B` : "—" },
    { label: "Revenue", value: snapshot.revenue ? `$${(snapshot.revenue / 1e9).toFixed(1)}B` : "—" },
    { label: "EBITDA", value: snapshot.ebitda ? `$${(snapshot.ebitda / 1e9).toFixed(1)}B` : "—" },
    { label: "Net Income", value: snapshot.netIncome ? `$${(snapshot.netIncome / 1e9).toFixed(1)}B` : "—" },
    { label: "P/E Ratio", value: snapshot.peRatio ? snapshot.peRatio.toFixed(1) + "x" : "—" },
    { label: "EV/EBITDA", value: snapshot.evEbitda ? snapshot.evEbitda.toFixed(1) + "x" : "—" },
    { label: "EV/Revenue", value: snapshot.evRevenue ? snapshot.evRevenue.toFixed(1) + "x" : "—" },
    { label: "D/E Ratio", value: snapshot.debtToEquity ? snapshot.debtToEquity.toFixed(2) + "x" : "—" },
    { label: "ROE", value: snapshot.returnOnEquity ? (snapshot.returnOnEquity * 100).toFixed(1) + "%" : "—" },
    { label: "Rev Growth", value: snapshot.revenueGrowth ? (snapshot.revenueGrowth * 100).toFixed(1) + "%" : "—" },
    { label: "Employees", value: snapshot.employees ? snapshot.employees.toLocaleString() : "—" },
    { label: "HQ", value: snapshot.headquarters ?? "—" },
  ] : [];

  return (
    <div>
      <PageHeader
        title="Bloomberg Terminal"
        description="Real-time company data, financials, and market intelligence"
      />
      <div className="p-4 space-y-4">
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 bg-card border border-border rounded-sm flex items-center px-3 gap-2">
            <span className="text-xs text-muted-foreground font-mono">TICKER:</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value.toUpperCase())}
              className="flex-1 bg-transparent text-sm font-mono font-bold text-primary outline-none py-2 tracking-widest"
              placeholder="AAPL"
            />
          </div>
          <button type="submit" className="px-4 py-2 text-xs bg-primary text-primary-foreground rounded-sm hover:bg-primary/90 tracking-wider uppercase">
            Search
          </button>
        </form>

        {isLoading ? (
          <div className="text-center text-xs text-muted-foreground py-12">Loading market data...</div>
        ) : snapshot ? (
          <>
            <div className="bg-card border border-border rounded-sm p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold font-mono text-primary tracking-widest">{ticker}</span>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-sm">{snapshot.sector}</span>
                    <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-sm">{snapshot.industry}</span>
                  </div>
                  <div className="text-lg font-semibold mt-1">{snapshot.companyName}</div>
                  <p className="text-xs text-muted-foreground mt-1 max-w-2xl">{snapshot.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold font-mono tabular-nums">${snapshot.price.toFixed(2)}</div>
                  {quote && (
                    <div className={`text-sm font-mono mt-0.5 ${quote.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {quote.change >= 0 ? "+" : ""}{quote.change.toFixed(2)} ({quote.changePercent >= 0 ? "+" : ""}{quote.changePercent.toFixed(2)}%)
                    </div>
                  )}
                  <button
                    onClick={handleAddWatchlist}
                    disabled={addToWatchlist.isPending}
                    className="mt-2 text-xs px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground rounded-sm transition-colors"
                  >
                    + Watchlist
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-sm">
              <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">Key Financials & Valuation</div>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-0 divide-x divide-border">
                {metrics.map((m) => (
                  <div key={m.label} className="px-4 py-3">
                    <div className="text-[10px] text-muted-foreground tracking-wider uppercase mb-1">{m.label}</div>
                    <div className="text-sm font-mono font-bold tabular-nums">{m.value}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-card border border-border rounded-sm">
              <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">News Feed</div>
              <div className="divide-y divide-border">
                {(news ?? []).map((n) => (
                  <div key={n.id} className="px-4 py-2.5 hover:bg-muted/20">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="text-xs font-medium text-foreground leading-snug">{n.headline}</div>
                        <div className="text-[10px] text-muted-foreground mt-0.5">{n.summary}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className={`text-[10px] px-1.5 py-0.5 rounded-sm ${n.sentiment === "positive" ? "bg-emerald-500/10 text-emerald-400" : n.sentiment === "negative" ? "bg-red-500/10 text-red-400" : "bg-muted text-muted-foreground"}`}>
                          {n.sentiment}
                        </div>
                        <div className="text-[10px] text-muted-foreground mt-1">{n.source}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
