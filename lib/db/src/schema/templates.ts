import { pgTable, text, serial, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const modelTemplatesTable = pgTable("model_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  assumptions: jsonb("assumptions"),
  structure: jsonb("structure"),
  tags: jsonb("tags").$type<string[]>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertModelTemplateSchema = createInsertSchema(modelTemplatesTable).omit({ id: true, createdAt: true });
export type InsertModelTemplate = z.infer<typeof insertModelTemplateSchema>;
export type ModelTemplate = typeof modelTemplatesTable.$inferSelect;
