import { pgTable, text, serial, timestamp, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const macroIndicatorsTable = pgTable("macro_indicators", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  code: text("code").notNull().unique(),
  value: real("value"),
  previousValue: real("previous_value"),
  change: real("change"),
  unit: text("unit").notNull(),
  frequency: text("frequency").notNull(),
  source: text("source").notNull(),
  history: jsonb("history").$type<Array<{ date: string; value: number }>>(),
  lastUpdated: timestamp("last_updated", { withTimezone: true }).notNull().defaultNow(),
});

export const insertMacroIndicatorSchema = createInsertSchema(macroIndicatorsTable).omit({ id: true });
export type InsertMacroIndicator = z.infer<typeof insertMacroIndicatorSchema>;
export type MacroIndicator = typeof macroIndicatorsTable.$inferSelect;
