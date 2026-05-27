import { pgTable, text, serial, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const promptSuggestionsTable = pgTable("prompt_suggestions", {
  id: serial("id").primaryKey(),
  category: text("category").notNull(),
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  description: text("description").notNull(),
  tags: jsonb("tags").$type<string[]>(),
});

export const workflowTemplatesTable = pgTable("workflow_templates", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  steps: jsonb("steps").notNull(),
  estimatedTime: text("estimated_time").notNull(),
});

export const insertPromptSuggestionSchema = createInsertSchema(promptSuggestionsTable).omit({ id: true });
export type InsertPromptSuggestion = z.infer<typeof insertPromptSuggestionSchema>;
export type PromptSuggestion = typeof promptSuggestionsTable.$inferSelect;

export const insertWorkflowTemplateSchema = createInsertSchema(workflowTemplatesTable).omit({ id: true });
export type InsertWorkflowTemplate = z.infer<typeof insertWorkflowTemplateSchema>;
export type WorkflowTemplate = typeof workflowTemplatesTable.$inferSelect;
