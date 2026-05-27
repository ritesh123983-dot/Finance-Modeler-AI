import { Router, type IRouter } from "express";

const router: IRouter = Router();

const PROMPT_SUGGESTIONS = [
  // Analyst
  { id: 1, category: "Financial Modeling", role: "analyst", title: "Build DCF Model", prompt: "Build a 5-year DCF model for [Company]. Use the following assumptions: revenue growth of [X]%, EBITDA margin of [Y]%, WACC of [Z]%, and terminal growth rate of [T]%. Show the key drivers, sensitivity analysis on WACC vs. terminal growth, and implied share price range.", description: "Complete DCF framework with sensitivity", tags: ["dcf", "modeling", "valuation"] },
  { id: 2, category: "Financial Modeling", role: "analyst", title: "Comparable Company Analysis", prompt: "Build a comparable company analysis for [Company] in the [Sector] sector. Find 6-8 public comparables and calculate EV/EBITDA, EV/Revenue, P/E, and PEG ratios. Determine an implied valuation range using median and mean multiples.", description: "Trading comps with multiple benchmarks", tags: ["comps", "multiples", "valuation"] },
  { id: 3, category: "Research", role: "analyst", title: "Company Deep Dive", prompt: "Conduct a comprehensive deep dive on [Company]. Cover: (1) business model and revenue streams, (2) competitive positioning and moat, (3) management track record, (4) financial profile and key metrics, (5) growth catalysts, (6) key risks, (7) valuation. Conclude with an investment recommendation.", description: "Full fundamental research framework", tags: ["research", "analysis"] },
  // Investment Banker
  { id: 4, category: "M&A Advisory", role: "investment_banker", title: "M&A Screening", prompt: "Identify 5-7 potential acquisition targets for [Acquirer] in the [Target Sector] space. For each target, analyze: strategic rationale, synergy potential (revenue and cost), estimated deal size at [X]x EBITDA, and key integration considerations. Rank by strategic fit.", description: "Systematic M&A target identification", tags: ["ma", "strategy", "screening"] },
  { id: 5, category: "M&A Advisory", role: "investment_banker", title: "Merger Model Setup", prompt: "Set up an accretion/dilution analysis for [Acquirer] acquiring [Target] at [X]x EBITDA. Assume [Y]% cash / [Z]% stock consideration, [A]% revenue synergies, and [B]% cost synergies. Show EPS accretion/dilution year 1-3 and breakeven synergies.", description: "Full merger consequences analysis", tags: ["ma", "accretion", "merger-model"] },
  { id: 6, category: "Pitch Preparation", role: "investment_banker", title: "Pitch Book Outline", prompt: "Create a comprehensive pitch book outline for an [IPO / M&A mandate / Financing] for [Company]. Include: executive summary, company overview, industry analysis, financial analysis, transaction structure, comparable transactions, valuation, and key risks. List specific slides and data needed for each section.", description: "Complete pitch book structure", tags: ["pitchbook", "ib", "presentation"] },
  // Private Equity
  { id: 7, category: "Deal Sourcing", role: "private_equity", title: "LBO Screening Criteria", prompt: "Evaluate [Company] as a potential LBO target. Assess: (1) FCF generation and cash conversion, (2) defensibility of EBITDA, (3) leverage capacity (target [X]x Net Debt/EBITDA), (4) exit options and timing, (5) operational improvement levers, (6) entry multiple at [Y]x and implied IRR at [Z]x exit.", description: "PE deal screening framework", tags: ["lbo", "pe", "deal-screening"] },
  { id: 8, category: "Value Creation", role: "private_equity", title: "100-Day Plan", prompt: "Design a 100-day value creation plan for a newly acquired [Company] in the [Industry] sector. Identify quick wins in: (1) revenue enhancement, (2) cost reduction, (3) working capital optimization, (4) management team assessment, (5) KPI dashboard setup. Prioritize by impact and feasibility.", description: "Post-acquisition value creation roadmap", tags: ["pe", "operations", "value-creation"] },
  { id: 9, category: "Exit Analysis", role: "private_equity", title: "Exit Strategy Analysis", prompt: "Analyze exit options for [Portfolio Company] after [X] years of ownership at [Y]x EBITDA entry. Evaluate: (1) strategic sale to [comparable acquirers], (2) secondary buyout, (3) IPO readiness. Show MOIC and IRR sensitivity at exit multiples of [A]x to [B]x EBITDA for each scenario.", description: "Full exit strategy with returns analysis", tags: ["pe", "exit", "returns"] },
  // Equity Research
  { id: 10, category: "Initiation of Coverage", role: "equity_researcher", title: "Initiation Report Framework", prompt: "Write an initiation of coverage report for [Company] ([Ticker]). Include: investment thesis (3-5 bullets), bull/base/bear cases with price targets, key financial model assumptions, industry context, competitive analysis, management assessment, and 12-month price target of $[X] based on [methodology].", description: "Full equity research initiation structure", tags: ["equity-research", "initiation", "coverage"] },
  { id: 11, category: "Earnings Analysis", role: "equity_researcher", title: "Earnings Preview", prompt: "Write an earnings preview for [Company] reporting [Quarter] results. Consensus estimates: Revenue $[X]B, EPS $[Y]. Our estimates: Revenue $[A]B, EPS $[B]. Key things to watch: (1) [metric 1], (2) [metric 2], (3) guidance for next quarter/year. Key risk to the upside/downside.", description: "Pre-earnings research note", tags: ["earnings", "research", "preview"] },
  { id: 12, category: "Sector Analysis", role: "equity_researcher", title: "Industry Overview", prompt: "Write a comprehensive sector overview for the [Industry] sector. Cover: market size and growth drivers, competitive landscape (key players and market share), regulatory environment, valuation framework, top stock picks with rationale, and key risks to the sector outlook.", description: "Sector deep-dive research framework", tags: ["sector", "research", "thematic"] },
];

const WORKFLOW_TEMPLATES = [
  {
    id: 1, name: "Full LBO Analysis", type: "lbo", role: "private_equity",
    description: "End-to-end LBO deal evaluation from sourcing to investment committee",
    estimatedTime: "4-6 hours",
    steps: [
      { order: 1, title: "LBO Screening", prompt: "Screen [Company] as an LBO target: FCF profile, leverage capacity, exit optionality", outputType: "screening_memo" },
      { order: 2, title: "Financial Model", prompt: "Build 5-year LBO model with debt schedule and returns waterfall", outputType: "excel_model" },
      { order: 3, title: "Scenario Analysis", prompt: "Run bull/base/bear cases varying entry multiple, EBITDA growth, and exit timing", outputType: "scenario_table" },
      { order: 4, title: "IC Memo Draft", prompt: "Draft investment committee memo with thesis, risks, and return analysis", outputType: "ic_memo" },
    ],
  },
  {
    id: 2, name: "M&A Buy-Side Process", type: "ma", role: "investment_banker",
    description: "Complete buy-side M&A advisory process from target ID to close",
    estimatedTime: "2-3 weeks",
    steps: [
      { order: 1, title: "Target Screening", prompt: "Identify and screen M&A targets matching [Acquirer] strategic criteria", outputType: "target_list" },
      { order: 2, title: "Valuation Analysis", prompt: "Build DCF, comps, and precedent transactions for top 3 targets", outputType: "valuation_bridge" },
      { order: 3, title: "Merger Model", prompt: "Build merger consequences analysis for preferred target", outputType: "merger_model" },
      { order: 4, title: "Pitch Book", prompt: "Compile full M&A pitch book for board presentation", outputType: "pitch_deck" },
    ],
  },
  {
    id: 3, name: "Equity Research Coverage", type: "research", role: "equity_researcher",
    description: "Initiate coverage with full fundamental analysis and price target",
    estimatedTime: "1-2 weeks",
    steps: [
      { order: 1, title: "Industry Analysis", prompt: "Conduct sector analysis for [Company]'s industry", outputType: "industry_overview" },
      { order: 2, title: "Financial Model", prompt: "Build 3-year forecast model with P&L, BS, and CF statements", outputType: "financial_model" },
      { order: 3, title: "Valuation", prompt: "Determine price target using DCF, comps, and precedent multiples", outputType: "valuation_summary" },
      { order: 4, title: "Research Note", prompt: "Write initiation of coverage with Buy/Hold/Sell recommendation", outputType: "research_report" },
    ],
  },
  {
    id: 4, name: "DCF Valuation Deep Dive", type: "dcf", role: "analyst",
    description: "Comprehensive DCF with scenario analysis and key driver sensitivity",
    estimatedTime: "2-4 hours",
    steps: [
      { order: 1, title: "Revenue Build", prompt: "Build bottoms-up revenue model with segment-level forecasts", outputType: "revenue_model" },
      { order: 2, title: "Margin Analysis", prompt: "Forecast EBITDA, EBIT, and FCF margins with operating leverage analysis", outputType: "margin_bridge" },
      { order: 3, title: "WACC Calculation", prompt: "Calculate WACC using CAPM, debt cost, and optimal capital structure", outputType: "wacc_analysis" },
      { order: 4, title: "Sensitivity Tables", prompt: "Build tornado chart and 2-way sensitivity tables for key assumptions", outputType: "sensitivity_analysis" },
    ],
  },
];

router.get("/prompts/suggestions", (req, res) => {
  const { category, role } = req.query;
  let suggestions = PROMPT_SUGGESTIONS;
  if (category && typeof category === "string") suggestions = suggestions.filter(p => p.category.toLowerCase().includes(category.toLowerCase()));
  if (role && typeof role === "string") suggestions = suggestions.filter(p => p.role === role);
  res.json(suggestions);
});

router.get("/prompts/workflows", (_req, res) => {
  res.json(WORKFLOW_TEMPLATES);
});

export default router;
