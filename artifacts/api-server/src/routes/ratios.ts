import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { financialRatiosTable } from "@workspace/db";
import { CreateRatioBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/ratios", async (_req, res) => {
  const ratios = await db.select().from(financialRatiosTable);
  if (ratios.length === 0) {
    // Seed with common financial ratios
    const defaults = [
      { name: "Price-to-Earnings (P/E)", category: "valuation", formula: "Market Price / EPS", description: "Measures how much investors pay per dollar of earnings", benchmark: 20, tags: ["valuation", "equity"] },
      { name: "EV/EBITDA", category: "valuation", formula: "Enterprise Value / EBITDA", description: "Measures total company value relative to operating earnings", benchmark: 12, tags: ["valuation", "ib"] },
      { name: "Price-to-Book (P/B)", category: "valuation", formula: "Market Price / Book Value per Share", description: "Compares market value to accounting book value", benchmark: 3, tags: ["valuation"] },
      { name: "Return on Equity (ROE)", category: "profitability", formula: "Net Income / Shareholders Equity", description: "Measures profitability relative to equity investment", benchmark: 0.15, tags: ["profitability", "pe"] },
      { name: "Return on Assets (ROA)", category: "profitability", formula: "Net Income / Total Assets", description: "Measures how efficiently assets generate profit", benchmark: 0.05, tags: ["profitability"] },
      { name: "EBITDA Margin", category: "profitability", formula: "EBITDA / Revenue", description: "Operating profitability before non-cash charges", benchmark: 0.20, tags: ["profitability", "margin"] },
      { name: "Net Profit Margin", category: "profitability", formula: "Net Income / Revenue", description: "Percentage of revenue converted to net income", benchmark: 0.10, tags: ["profitability", "margin"] },
      { name: "Current Ratio", category: "liquidity", formula: "Current Assets / Current Liabilities", description: "Short-term liquidity measure", benchmark: 2.0, tags: ["liquidity", "credit"] },
      { name: "Quick Ratio", category: "liquidity", formula: "(Cash + AR) / Current Liabilities", description: "Liquidity excluding inventory", benchmark: 1.0, tags: ["liquidity"] },
      { name: "Debt/Equity", category: "leverage", formula: "Total Debt / Total Equity", description: "Financial leverage measure", benchmark: 0.5, tags: ["leverage", "credit"] },
      { name: "Net Debt / EBITDA", category: "leverage", formula: "Net Debt / EBITDA", description: "Leverage relative to operating earnings (LBO metric)", benchmark: 4.0, tags: ["leverage", "lbo", "pe"] },
      { name: "Asset Turnover", category: "efficiency", formula: "Revenue / Total Assets", description: "How efficiently assets generate revenue", benchmark: 1.0, tags: ["efficiency"] },
      { name: "Inventory Turnover", category: "efficiency", formula: "COGS / Average Inventory", description: "How quickly inventory is sold", benchmark: 6.0, tags: ["efficiency", "operations"] },
      { name: "Revenue Growth (YoY)", category: "profitability", formula: "(Revenue_t - Revenue_t-1) / Revenue_t-1", description: "Annual revenue growth rate", benchmark: 0.10, tags: ["growth"] },
    ];
    await db.insert(financialRatiosTable).values(defaults);
    return res.json(defaults.map((d, i) => ({ ...d, id: i + 1 })));
  }
  return res.json(ratios);
});

router.post("/ratios", async (req, res) => {
  const body = CreateRatioBody.parse(req.body);
  const [ratio] = await db.insert(financialRatiosTable).values(body).returning();
  res.status(201).json(ratio);
});

export default router;
