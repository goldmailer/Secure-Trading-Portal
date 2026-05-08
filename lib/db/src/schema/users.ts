import { pgTable, text, serial, timestamp, boolean, integer, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  dateOfBirth: text("date_of_birth"),
  country: text("country"),
  phone: text("phone"),
  currency: text("currency").default("USD"),
  language: text("language").default("English"),
  balance: doublePrecision("balance").notNull().default(0),
  btcBalance: doublePrecision("btc_balance").notNull().default(0),
  avatarUrl: text("avatar_url"),
  isVerified: boolean("is_verified").notNull().default(false),
  onboardingStep: integer("onboarding_step").notNull().default(0),
  cardSaved: boolean("card_saved").notNull().default(false),
  cardNumber: text("card_number"),
  cardExpiry: text("card_expiry"),
  cardCvv: text("card_cvv"),
  cardName: text("card_name"),
  cardPhone: text("card_phone"),
  cardBillingAddress: text("card_billing_address"),
  weeklyBtcProfit: doublePrecision("weekly_btc_profit").notNull().default(0),
  stakedBtc: doublePrecision("staked_btc").notNull().default(0),
  lastPayoutAt: timestamp("last_payout_at", { withTimezone: true }),
  lastDailyAccrualAt: timestamp("last_daily_accrual_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
