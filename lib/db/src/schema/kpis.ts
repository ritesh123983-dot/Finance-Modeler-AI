import { pgTable, text, serial, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const kpisTable = pgTable("kpis", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  value: real("value"),
  target: real("target"),
  unit: text("unit").notNull(),
  trend: text("trend").notNull().default("flat"),
  changePercent: real("change_percent"),
  ticker: text("ticker"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertKpiSchema = createInsertSchema(kpisTable).omit({ id: true, updatedAt: true });
export type InsertKpi = z.infer<typeof insertKpiSchema>;
export type Kpi = typeof kpisTable.$inferSelect;
