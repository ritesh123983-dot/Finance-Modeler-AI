import { pgTable, text, serial, timestamp, integer, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const riskAnalysesTable = pgTable("risk_analyses", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  modelId: integer("model_id"),
  riskType: text("risk_type").notNull(),
  metrics: jsonb("metrics").notNull(),
  findings: jsonb("findings").$type<string[]>().notNull(),
  riskScore: real("risk_score"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertRiskAnalysisSchema = createInsertSchema(riskAnalysesTable).omit({ id: true, createdAt: true });
export type InsertRiskAnalysis = z.infer<typeof insertRiskAnalysisSchema>;
export type RiskAnalysis = typeof riskAnalysesTable.$inferSelect;
