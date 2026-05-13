import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { investorsTable } from "./investors";
import { propertiesTable } from "./properties";

export const distributionsTable = pgTable("distributions", {
  id: serial("id").primaryKey(),
  investorId: integer("investor_id").notNull().references(() => investorsTable.id),
  propertyId: integer("property_id").notNull().references(() => propertiesTable.id),
  amount: numeric("amount", { precision: 15, scale: 2 }).notNull(),
  type: text("type").notNull().default("return"),
  status: text("status").notNull().default("scheduled"),
  scheduledDate: text("scheduled_date"),
  paidDate: text("paid_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDistributionSchema = createInsertSchema(distributionsTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertDistribution = z.infer<typeof insertDistributionSchema>;
export type Distribution = typeof distributionsTable.$inferSelect;
