import { Router, type IRouter } from "express";

const router: IRouter = Router();

function mockQuote(ticker: string) {
  const seed = ticker.split("").reduce((s, c) => s + c.charCodeAt(0), 0);
  const rng = (min: number, max: number) => min + ((seed * 9301 + 49297) % 233280) / 233280 * (max - min);
  const price = Math.round(rng(20, 800) * 100) / 100;
  const change = Math.round((rng(-5, 5)) * 100) / 100;
  return {
    ticker: ticker.toUpperCase(),
    companyName: `${ticker.toUpperCase()} Corporation`,
    price,
    change,
    changePercent: Math.round(change / price * 10000) / 100,
    volume: Math.round(rng(1_000_000, 50_000_000)),
    marketCap: Math.round(price * rng(100_000_000, 50_000_000_000)),
    high52w: Math.round(price * rng(1.1, 1.5) * 100) / 100,
    low52w: Math.round(price * rng(0.5, 0.9) * 100) / 100,
    peRatio: Math.round(rng(8, 60) * 10) / 10,
    timestamp: new Date(),
  };
}

const COMPANY_MAP: Record<string, { name: string; sector: string; industry: string; description: string }> = {
  AAPL: { name: "Apple Inc.", sector: "Technology", industry: "Consumer Electronics", description: "Apple designs, manufactures and markets consumer electronics, software, and online services globally." },
  MSFT: { name: "Microsoft Corporation", sector: "Technology", industry: "Software", description: "Microsoft develops and supports software, services, devices, and solutions worldwide." },
  GOOGL: { name: "Alphabet Inc.", sector: "Technology", industry: "Internet Services", description: "Alphabet operates Google Search, YouTube, Google Cloud, and various other technology businesses." },
  AMZN: { name: "Amazon.com Inc.", sector: "Consumer Discretionary", industry: "E-Commerce", description: "Amazon is a global technology and e-commerce company with AWS cloud, retail, and media businesses." },
  META: { name: "Meta Platforms Inc.", sector: "Technology", industry: "Social Media", description: "Meta owns Facebook, Instagram, WhatsApp, and is investing in virtual reality via Meta Quest." },
  TSLA: { name: "Tesla Inc.", sector: "Consumer Discretionary", industry: "Electric Vehicles", description: "Tesla designs and manufactures electric vehicles, energy storage, and solar products." },
  JPM: { name: "JPMorgan Chase & Co.", sector: "Financial Services", industry: "Banking", description: "JPMorgan Chase is a global financial services firm and the largest U.S. bank by assets." },
  GS: { name: "Goldman Sachs Group Inc.", sector: "Financial Services", industry: "Investment Banking", description: "Goldman Sachs is a leading global investment bank providing financial services to corporations, governments, and institutions." },
};

const NEWS_HEADLINES = [
  "Strong Q4 results beat consensus estimates by wide margin",
  "Company announces strategic acquisition to accelerate growth",
  "Analyst upgrades stock to Buy with new price target",
  "Management raises full-year guidance on strong demand",
  "New product launch drives record revenue quarter",
  "Cost-cutting measures expected to boost margins significantly",
  "Company expands into new international markets",
  "Board approves $5B share repurchase program",
];

router.get("/market/quote", (req, res) => {
  const { ticker } = req.query;
  if (!ticker || typeof ticker !== "string") return res.status(400).json({ error: "ticker required" });
  return res.json(mockQuote(ticker));
});

router.get("/market/news", (req, res) => {
  const { ticker, limit } = req.query;
  const n = Math.min(Number(limit ?? 10), 20);
  const t = typeof ticker === "string" ? ticker.toUpperCase() : null;
  const items = Array.from({ length: n }, (_, i) => ({
    id: `news-${i}`,
    headline: t ? `${t}: ${NEWS_HEADLINES[i % NEWS_HEADLINES.length]}` : NEWS_HEADLINES[i % NEWS_HEADLINES.length],
    summary: "Markets are closely watching developments as the company reports key milestones in its strategic transformation.",
    source: ["Bloomberg", "Reuters", "WSJ", "CNBC", "Financial Times"][i % 5],
    url: "https://example.com/news",
    ticker: t,
    publishedAt: new Date(Date.now() - i * 3600 * 1000),
    sentiment: (["positive", "neutral", "negative"] as const)[i % 3],
  }));
  res.json(items);
});

router.get("/market/company/:ticker", (req, res) => {
  const ticker = req.params["ticker"]!.toUpperCase();
  const known = COMPANY_MAP[ticker];
  const quote = mockQuote(ticker);
  const ev = quote.marketCap * 1.1;
  res.json({
    ticker,
    companyName: known?.name ?? `${ticker} Corporation`,
    sector: known?.sector ?? "Technology",
    industry: known?.industry ?? "General",
    description: known?.description ?? "A publicly traded company focused on delivering shareholder value.",
    price: quote.price,
    marketCap: quote.marketCap,
    enterpriseValue: ev,
    revenue: Math.round(quote.marketCap * 0.12),
    ebitda: Math.round(quote.marketCap * 0.025),
    netIncome: Math.round(quote.marketCap * 0.018),
    peRatio: quote.peRatio,
    evEbitda: Math.round(ev / (quote.marketCap * 0.025) * 10) / 10,
    evRevenue: Math.round(ev / (quote.marketCap * 0.12) * 10) / 10,
    debtToEquity: Math.round(Math.random() * 1.5 * 100) / 100,
    returnOnEquity: Math.round(Math.random() * 0.3 * 1000) / 1000,
    revenueGrowth: Math.round((Math.random() * 0.3 - 0.05) * 1000) / 1000,
    employees: Math.round(Math.random() * 200000 + 1000),
    headquarters: "New York, NY",
    website: `https://www.${ticker.toLowerCase()}.com`,
  });
});

export default router;
