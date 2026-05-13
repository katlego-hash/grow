import { pgTable, text, serial, timestamp, numeric, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  targetAmount: numeric("target_amount", { precision: 15, scale: 2 }).notNull(),
  raisedAmount: numeric("raised_amount", { precision: 15, scale: 2 }).notNull().default("0"),
  status: text("status").notNull().default("fundraising"),
  expectedReturn: numeric("expected_return", { precision: 5, scale: 2 }).notNull(),
  actualReturn: numeric("actual_return", { precision: 5, scale: 2 }),
  startDate: text("start_date"),
  endDate: text("end_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true, createdAt: true, updatedAt: true, raisedAmount: true,
});
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
