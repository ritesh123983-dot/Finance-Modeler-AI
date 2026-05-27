import { pgTable, text, serial, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const scenariosTable = pgTable("scenarios", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  modelId: integer("model_id"),
  scenarioType: text("scenario_type").notNull().default("base"),
  variables: jsonb("variables").notNull(),
  results: jsonb("results"),
  description: text("description"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const simulationsTable = pgTable("simulations", {
  id: serial("id").primaryKey(),
  modelId: integer("model_id"),
  iterations: integer("iterations").notNull(),
  outputMetric: text("output_metric").notNull(),
  mean: text("mean").notNull(),
  p5: text("p5").notNull(),
  p95: text("p95").notNull(),
  distribution: jsonb("distribution"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertScenarioSchema = createInsertSchema(scenariosTable).omit({ id: true, createdAt: true });
export type InsertScenario = z.infer<typeof insertScenarioSchema>;
export type Scenario = typeof scenariosTable.$inferSelect;

export const insertSimulationSchema = createInsertSchema(simulationsTable).omit({ id: true, createdAt: true });
export type InsertSimulation = z.infer<typeof insertSimulationSchema>;
export type Simulation = typeof simulationsTable.$inferSelect;
