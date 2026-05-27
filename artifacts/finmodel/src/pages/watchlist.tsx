import { useState } from "react";
import { useGetWatchlist, useAddWatchlistItem, useRemoveWatchlistItem, useGetMarketQuote } from "@workspace/api-client-react";
import { PageHeader } from "@/components/ui/page-header";
import { Link } from "wouter";

export default function Watchlist() {
  const { data: items } = useGetWatchlist();
  const addItem = useAddWatchlistItem();
  const removeItem = useRemoveWatchlistItem();
  const [showAdd, setShowAdd] = useState(false);
  const [tickerInput, setTickerInput] = useState("");
  const [lookupTicker, setLookupTicker] = useState("");

  const { data: quote } = useGetMarketQuote(
    { ticker: lookupTicker },
    { query: { enabled: lookupTicker.length > 0, queryKey: [] as unknown[] } }
  );

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setLookupTicker(tickerInput.toUpperCase());
  };

  const handleAdd = () => {
    if (!quote) return;
    addItem.mutate({
      data: {
        ticker: lookupTicker,
        companyName: quote.companyName,
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        marketCap: quote.marketCap,
        peRatio: quote.peRatio ?? undefined,
      }
    });
    setLookupTicker("");
    setTickerInput("");
    setShowAdd(false);
  };

  return (
    <div>
      <PageHeader
        title="Watchlist"
        description="Track tickers with live quotes and key valuation metrics"
        actions={
          <button onClick={() => setShowAdd(!showAdd)} className="text-xs px-3 py-1.5 bg-primary text-primary-foreground rounded-sm hover:bg-primary/90">
            + Add Ticker
          </button>
        }
      />
      <div className="p-6 space-y-4">
        {showAdd && (
          <div className="bg-card border border-primary/30 rounded-sm p-4 space-y-3">
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                placeholder="Enter ticker (e.g. MSFT)"
                value={tickerInput}
                onChange={e => setTickerInput(e.target.value.toUpperCase())}
                className="flex-1 bg-background border border-border rounded-sm px-3 py-2 text-xs outline-none focus:border-primary font-mono tracking-widest"
              />
              <button type="submit" className="text-xs px-4 py-2 bg-secondary text-secondary-foreground rounded-sm">Lookup</button>
            </form>
            {quote && (
              <div className="flex items-center justify-between bg-background/50 border border-border rounded-sm p-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-mono text-primary">{lookupTicker}</span>
                    <span className="text-xs text-muted-foreground">{quote.companyName}</span>
                  </div>
                  <div className="text-sm font-mono font-bold mt-1">${quote.price.toFixed(2)}
                    <span className={`text-xs ml-2 ${quote.change >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {quote.change >= 0 ? "+" : ""}{quote.change.toFixed(2)} ({quote.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    Mkt Cap: ${(quote.marketCap / 1e9).toFixed(1)}B · P/E: {quote.peRatio ? quote.peRatio.toFixed(1) + "x" : "—"}
                  </div>
                </div>
                <button onClick={handleAdd} className="text-xs px-4 py-2 bg-primary text-primary-foreground rounded-sm">Add to Watchlist</button>
              </div>
            )}
          </div>
        )}

        <div className="bg-card border border-border rounded-sm">
          <div className="px-4 py-2 border-b border-border text-[10px] tracking-widest uppercase text-muted-foreground">
            {(items ?? []).length} tickers tracked
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border">
                {["Ticker", "Company", "Price", "Change", "Change%", "Mkt Cap", "P/E", "EV/EBITDA", "Sector", ""].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-muted-foreground font-normal tracking-wider text-[10px] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(items ?? []).map(item => (
                <tr key={item.id} className="border-b border-border/50 hover:bg-muted/20">
                  <td className="px-4 py-2">
                    <Link href={`/terminal?ticker=${item.ticker}`}>
                      <span className="font-bold font-mono text-primary cursor-pointer hover:underline">{item.ticker}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">{item.companyName}</td>
                  <td className="px-4 py-2 font-mono font-bold">{item.price ? `$${item.price.toFixed(2)}` : "—"}</td>
                  <td className={`px-4 py-2 font-mono ${(item.change ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {item.change !== null && item.change !== undefined ? `${item.change >= 0 ? "+" : ""}${item.change.toFixed(2)}` : "—"}
                  </td>
                  <td className={`px-4 py-2 font-mono ${(item.changePercent ?? 0) >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                    {item.changePercent !== null && item.changePercent !== undefined ? `${item.changePercent >= 0 ? "+" : ""}${item.changePercent.toFixed(2)}%` : "—"}
                  </td>
                  <td className="px-4 py-2 font-mono text-muted-foreground">
                    {item.marketCap ? `$${(item.marketCap / 1e9).toFixed(1)}B` : "—"}
                  </td>
                  <td className="px-4 py-2 font-mono">{item.peRatio ? `${item.peRatio.toFixed(1)}x` : "—"}</td>
                  <td className="px-4 py-2 font-mono">{item.evEbitda ? `${item.evEbitda.toFixed(1)}x` : "—"}</td>
                  <td className="px-4 py-2 text-muted-foreground">{item.sector ?? "—"}</td>
                  <td className="px-4 py-2">
                    <button onClick={() => removeItem.mutate({ id: item.id })} className="text-[10px] text-red-400/50 hover:text-red-400">✕</button>
                  </td>
                </tr>
              ))}
              {(items ?? []).length === 0 && (
                <tr><td colSpan={10} className="px-4 py-8 text-center text-muted-foreground/50">Add tickers to your watchlist to track them here</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
