import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const secAnalysesTable = pgTable("sec_analyses", {
  id: serial("id").primaryKey(),
  ticker: text("ticker").notNull(),
  companyName: text("company_name").notNull(),
  formType: text("form_type").notNull(),
  analysisType: text("analysis_type").notNull(),
  summary: text("summary").notNull(),
  keyRisks: jsonb("key_risks").$type<string[]>(),
  financialHighlights: jsonb("financial_highlights"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertSecAnalysisSchema = createInsertSchema(secAnalysesTable).omit({ id: true, createdAt: true });
export type InsertSecAnalysis = z.infer<typeof insertSecAnalysisSchema>;
export type SecAnalysis = typeof secAnalysesTable.$inferSelect;
