import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// A single row = one lead submission + the AI's qualification of it.
// Kept intentionally flat (one table) since the app has no auth, no
// multi-tenant concept, and no relations to model yet.
export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),

  // --- Input: what the prospect/client typed into the form ---
  company: text("company").notNull(),
  website: text("website"), // optional
  service: text("service").notNull(),
  budget: text("budget"), // optional, free text (e.g. "$5,000", "not sure")
  goal: text("goal").notNull(),

  // --- Output: what Claude returned ---
  qualification: text("qualification").notNull(), // "High" | "Medium" | "Low"
  reasoning: text("reasoning").notNull(),
  missingInfo: text("missing_info").notNull(), // JSON-stringified string[]
  nextAction: text("next_action").notNull(),

  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type LeadRow = typeof leads.$inferSelect;
export type NewLeadRow = typeof leads.$inferInsert;
