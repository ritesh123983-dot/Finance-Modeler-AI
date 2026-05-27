# FinModel Pro

AI-powered financial modeling and research platform for investment bankers, private equity professionals, equity researchers, and financial analysts.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/finmodel run dev` — run the React frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Optional env: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL` — for AI features (SEC analysis, transcript analysis, memo generation, AI chat)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, TanStack Query, wouter, Tailwind CSS, shadcn/ui, Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- AI: OpenAI via Replit AI Integrations (lazy init — server starts without AI creds)

## Where things live

- `lib/api-spec/openapi.yaml` — full API contract (source of truth, 40+ endpoints)
- `lib/db/src/schema/` — all Drizzle table definitions (18 schema files)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod request/response schemas
- `artifacts/api-server/src/routes/` — all Express route handlers (21 route files)
- `artifacts/finmodel/src/` — React frontend

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks + Zod validators. Never hand-write API types.
- Lazy AI client init: `streamText()` and image functions create the OpenAI client on first use, so server boots without AI env vars.
- SSE streaming: AI analysis endpoints (SEC, transcripts, memos, AI chat) use Server-Sent Events for real-time streaming responses.
- Mock market data: Market data endpoints (`/market/quote`, `/market/news`, `/market/company/:ticker`) return deterministic mock data seeded by ticker hash. Replace with a real provider (Polygon, Alpha Vantage) when ready.
- Seed-on-first-load: Templates, financial ratios, and macro indicators seed default data on first GET if the table is empty.

## Product

**18 modules:**
1. Dashboard — Live platform stats, market movers, recent activity
2. Bloomberg Terminal — Company search, quotes, news, company snapshots
3. Financial Models — DCF, LBO, M&A, Comps, Precedents with version history
4. Datasets — Excel-like data editor with import/export
5. Portfolio Management — Holdings, P&L, sector allocation, performance tracking
6. Scenario Analysis — Bull/base/bear/stress scenarios with sensitivity tables
7. Monte Carlo Simulations — Distribution-based probabilistic modeling
8. Earnings Transcripts — Upload and AI-analyze earnings call transcripts
9. Investment Memos — AI-generated memos, IC memos, pitch decks, research notes
10. KPI Dashboard — Track metrics with trend indicators and targets
11. Macro Data — Economic indicators (Fed Funds, CPI, GDP, yields, VIX)
12. Risk Analysis — Market, credit, liquidity, operational, concentration risk
13. Ratio Library — 14 built-in ratios + custom ratio builder
14. SEC Research — EDGAR filing search + AI analysis
15. Prompt Library — Role-based prompts for analysts, IB, PE, equity research
16. Collaboration Workspaces — Teams with role-based access (owner/admin/analyst/viewer)
17. Alert System — Price, news, earnings, model change, KPI breach alerts
18. Audit Trail — Full action history with entity-level filtering
19. AI Assistant — CFI-style finance AI with conversation history and SSE streaming

## User preferences

_Populate as you build._

## Gotchas

- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec change, not just `typecheck:libs` (the codegen script chains both).
- The AI react integration lib (`lib/integrations-openai-ai-react`) requires `@types/react` as a devDependency — it's already set, but if you see "cannot find module 'react'" errors in that lib, run `pnpm install`.
- Market data is mocked — prices are deterministic based on ticker hash, not real-time. Integrate Polygon.io or similar for production.
- Audit log is written manually in route handlers — remember to add audit entries when adding new entity mutations.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See `lib/api-spec/openapi.yaml` for the full API contract
