import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey(),
  telegramId: text("telegram_id").notNull().unique(),
  username: text("username").notNull(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  photoUrl: text("photo_url"),
  points: integer("points").notNull().default(0),
  energy: integer("energy").notNull().default(1000),
  maxEnergy: integer("max_energy").notNull().default(1000),
  multitapLevel: integer("multitap_level").notNull().default(1),
  energyLimitLevel: integer("energy_limit_level").notNull().default(1),
  rechargingSpeedLevel: integer("recharging_speed_level").notNull().default(1),
  referredBy: text("referred_by"),
  referralCode: text("referral_code").notNull().unique(),
  referralCount: integer("referral_count").notNull().default(0),
  lastEnergyUpdate: timestamp("last_energy_update").notNull().defaultNow(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const boosts = pgTable("boosts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  boostType: text("boost_type").notNull(),
  expiresAt: timestamp("expires_at"),
  isPermanent: boolean("is_permanent").notNull().default(false),
  purchasedAt: timestamp("purchased_at").notNull().defaultNow(),
});

export const nfts = pgTable("nfts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  rarity: text("rarity").notNull(),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  droppedAt: timestamp("dropped_at").notNull().defaultNow(),
});

export const dailyCombos = pgTable("daily_combos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  date: text("date").notNull(),
  selectedCards: jsonb("selected_cards").notNull(),
  isCompleted: boolean("is_completed").notNull().default(false),
  completedAt: timestamp("completed_at"),
});

export const nftDrops = pgTable("nft_drops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull(),
  lastDropAt: timestamp("last_drop_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  lastEnergyUpdate: true,
});

export const insertBoostSchema = createInsertSchema(boosts).omit({
  id: true,
  purchasedAt: true,
});

export const insertNftSchema = createInsertSchema(nfts).omit({
  id: true,
  droppedAt: true,
});

export const insertDailyComboSchema = createInsertSchema(dailyCombos).omit({
  id: true,
  completedAt: true,
});

export const insertNftDropSchema = createInsertSchema(nftDrops).omit({
  id: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertBoost = z.infer<typeof insertBoostSchema>;
export type Boost = typeof boosts.$inferSelect;
export type InsertNft = z.infer<typeof insertNftSchema>;
export type Nft = typeof nfts.$inferSelect;
export type InsertDailyCombo = z.infer<typeof insertDailyComboSchema>;
export type DailyCombo = typeof dailyCombos.$inferSelect;
export type InsertNftDrop = z.infer<typeof insertNftDropSchema>;
export type NftDrop = typeof nftDrops.$inferSelect;

export type BoostItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  type: string;
  duration?: number;
  value?: number;
  icon: string;
};

export type NftRarity = "Common" | "Rare" | "Epic" | "Legendary";

export type TelegramUser = {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
};
