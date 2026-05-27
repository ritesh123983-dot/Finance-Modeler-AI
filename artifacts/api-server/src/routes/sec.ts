import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { secAnalysesTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { AnalyzeSecFilingBody } from "@workspace/api-zod";
import { streamText } from "@workspace/integrations-openai-ai-server";

const router: IRouter = Router();

const MOCK_FILINGS = [
  { id: "0001193125-24-001001", companyName: "Apple Inc.", ticker: "AAPL", formType: "10-K", filingDate: "2024-11-01", description: "Annual Report for fiscal year 2024", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=AAPL" },
  { id: "0001193125-24-001002", companyName: "Microsoft Corporation", ticker: "MSFT", formType: "10-Q", filingDate: "2024-10-15", description: "Quarterly Report for Q1 FY2025", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=MSFT" },
  { id: "0001193125-24-001003", companyName: "Alphabet Inc.", ticker: "GOOGL", formType: "10-K", filingDate: "2024-02-01", description: "Annual Report for fiscal year 2023", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=GOOGL" },
  { id: "0001193125-24-001004", companyName: "Amazon.com Inc.", ticker: "AMZN", formType: "8-K", filingDate: "2024-09-20", description: "Current Report - Earnings Release", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=AMZN" },
  { id: "0001193125-24-001005", companyName: "Tesla Inc.", ticker: "TSLA", formType: "10-Q", filingDate: "2024-10-22", description: "Quarterly Report for Q3 2024", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=TSLA" },
  { id: "0001193125-24-001006", companyName: "JPMorgan Chase & Co.", ticker: "JPM", formType: "10-K", filingDate: "2024-02-14", description: "Annual Report for fiscal year 2023", url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=JPM" },
];

router.get("/sec/search", (req, res) => {
  const { query, formType } = req.query;
  let results = MOCK_FILINGS;
  if (query && typeof query === "string") {
    const q = query.toLowerCase();
    results = results.filter(f => f.companyName.toLowerCase().includes(q) || (f.ticker ?? "").toLowerCase().includes(q));
  }
  if (formType && typeof formType === "string") {
    results = results.filter(f => f.formType === formType);
  }
  res.json(results);
});

router.post("/sec/filings/:id/analyze", async (req, res) => {
  const { id } = req.params;
  const filing = MOCK_FILINGS.find(f => f.id === id);
  const { analysisType, ticker, formType } = AnalyzeSecFilingBody.parse(req.body);

  const company = filing?.companyName ?? ticker ?? "the company";
  const form = filing?.formType ?? formType ?? "10-K";

  const promptMap: Record<string, string> = {
    risks: `Analyze the key risk factors from ${company}'s ${form} SEC filing. Categorize into: business risks, market risks, financial risks, regulatory risks, and operational risks. Provide specific risk factors typical for this type of company.`,
    financials: `Extract and analyze the key financial metrics and trends from ${company}'s ${form}. Cover: revenue growth, margin analysis, cash flow trends, balance sheet highlights, and year-over-year comparisons.`,
    summary: `Provide a comprehensive executive summary of ${company}'s ${form} SEC filing. Cover: business overview, financial performance, key developments, management outlook, and investment implications.`,
    valuation_inputs: `Extract valuation-relevant data from ${company}'s ${form}: revenue, EBITDA, FCF, CapEx, working capital, net debt, shares outstanding, and any guidance. Format as structured data useful for a DCF or comps model.`,
  };

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  await streamText({
    system: "You are a senior equity research analyst specializing in SEC filing analysis. Provide detailed, actionable insights in professional analyst format with specific data points and implications.",
    prompt: promptMap[analysisType] ?? promptMap["summary"]!,
    onChunk: (chunk) => res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`),
    onDone: () => { res.write("data: [DONE]\n\n"); res.end(); },
    onError: (err) => { res.write(`data: ${JSON.stringify({ error: String(err) })}\n\n`); res.end(); },
  });
});

router.get("/sec/saved", async (_req, res) => {
  const analyses = await db.select().from(secAnalysesTable).orderBy(desc(secAnalysesTable.createdAt));
  res.json(analyses);
});

export default router;
