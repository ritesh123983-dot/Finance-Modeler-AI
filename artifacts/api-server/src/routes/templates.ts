import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { modelTemplatesTable as templatesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

const DEFAULT_TEMPLATES = [
  {
    name: "3-Statement LBO Model",
    type: "lbo" as const,
    category: "Private Equity",
    description: "Full leveraged buyout model with entry/exit multiples, debt schedule, and returns waterfall",
    assumptions: { entryMultiple: 8, exitMultiple: 9, debtToEbitda: 5, holdPeriod: 5 },
    structure: { sheets: ["IS", "BS", "CF", "Debt Schedule", "Returns"] },
    tags: ["pe", "lbo", "returns"],
  },
  {
    name: "DCF Valuation Model",
    type: "dcf" as const,
    category: "Equity Research",
    description: "Discounted cash flow model with WACC calculation, terminal value, and sensitivity tables",
    assumptions: { wacc: 0.10, terminalGrowth: 0.025, projectionYears: 5 },
    structure: { sheets: ["Projections", "WACC", "DCF", "Sensitivity"] },
    tags: ["dcf", "valuation", "equity_research"],
  },
  {
    name: "M&A Accretion/Dilution",
    type: "ma" as const,
    category: "Investment Banking",
    description: "Merger model analyzing accretion/dilution to acquirer EPS with synergies",
    assumptions: { synergies: 0.05, purchasePremium: 0.30, cashConsideration: 0.50 },
    structure: { sheets: ["Sources & Uses", "PF Income Statement", "A/D Analysis"] },
    tags: ["ma", "accretion", "ib"],
  },
  {
    name: "Comparable Companies Analysis",
    type: "comps" as const,
    category: "Equity Research",
    description: "Trading comps with EV/EBITDA, P/E, EV/Revenue, and PEG multiples",
    assumptions: { metrics: ["ev_ebitda", "pe", "ev_revenue", "peg"] },
    structure: { sheets: ["Comps Table", "Football Field", "Summary"] },
    tags: ["comps", "valuation", "multiples"],
  },
  {
    name: "Precedent Transactions",
    type: "precedents" as const,
    category: "Investment Banking",
    description: "M&A precedent transaction analysis with deal premiums and valuation multiples",
    assumptions: { metrics: ["ev_ebitda", "ev_revenue", "premium_paid"] },
    structure: { sheets: ["Transaction Table", "Analysis", "Summary"] },
    tags: ["precedents", "ma", "ib"],
  },
];

router.get("/templates", async (_req, res) => {
  const templates = await db.select().from(templatesTable);
  if (templates.length === 0) {
    const inserted = await db.insert(templatesTable).values(DEFAULT_TEMPLATES).returning();
    return res.json(inserted);
  }
  return res.json(templates);
});

router.get("/templates/:id", async (req, res) => {
  const id = Number(req.params["id"]);
  const [template] = await db.select().from(templatesTable).where(eq(templatesTable.id, id));
  if (!template) return res.status(404).json({ error: "Not found" });
  return res.json(template);
});

export default router;
