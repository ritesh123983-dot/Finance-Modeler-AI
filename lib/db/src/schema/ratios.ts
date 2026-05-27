import { pgTable, text, serial, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const financialRatiosTable = pgTable("financial_ratios", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  formula: text("formula").notNull(),
  description: text("description").notNull(),
  benchmark: real("benchmark"),
  tags: jsonb("tags").$type<string[]>(),
});

export const insertFinancialRatioSchema = createInsertSchema(financialRatiosTable).omit({ id: true });
export type InsertFinancialRatio = z.infer<typeof insertFinancialRatioSchema>;
export type FinancialRatio = typeof financialRatiosTable.$inferSelect;
