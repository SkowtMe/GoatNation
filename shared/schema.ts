import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  unique
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  subscriptionTier: varchar("subscription_tier", { enum: ["fan", "super", "legacy"] }),
  subscriptionStatus: varchar("subscription_status", { enum: ["active", "cancelled", "past_due"] }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// GOAT athletes table
export const goats = pgTable("goats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  sport: varchar("sport").notNull(),
  description: text("description"),
  imageUrl: varchar("image_url"),
  goatScore: integer("goat_score").default(0),
  achievements: text("achievements"),
  championships: integer("championships").default(0),
  totalVotes: integer("total_votes").default(0),
  winRate: decimal("win_rate", { precision: 5, scale: 2 }).default("0.00"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Battle system
export const battles = pgTable("battles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  goat1Id: varchar("goat1_id").notNull().references(() => goats.id),
  goat2Id: varchar("goat2_id").notNull().references(() => goats.id),
  title: varchar("title").notNull(),
  description: text("description"),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  status: varchar("status", { enum: ["active", "ended", "upcoming"] }).default("active"),
  goat1Votes: integer("goat1_votes").default(0),
  goat2Votes: integer("goat2_votes").default(0),
  totalVotes: integer("total_votes").default(0),
  winnerId: varchar("winner_id").references(() => goats.id),
  createdAt: timestamp("created_at").defaultNow(),
});

// User votes tracking
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  battleId: varchar("battle_id").notNull().references(() => battles.id),
  goatId: varchar("goat_id").notNull().references(() => goats.id),
  votingPower: integer("voting_power").default(1), // Based on subscription tier
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [
  unique().on(table.userId, table.battleId), // One vote per user per battle
]);

// Impact programs tracking
export const impactPrograms = pgTable("impact_programs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  location: varchar("location").notNull(),
  description: text("description"),
  amountFunded: decimal("amount_funded", { precision: 10, scale: 2 }).default("0.00"),
  youthImpacted: integer("youth_impacted").default(0),
  status: varchar("status", { enum: ["funded", "in_progress", "completed"] }).default("funded"),
  fundedDate: timestamp("funded_date").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const userRelations = relations(users, ({ many }) => ({
  votes: many(votes),
}));

export const goatRelations = relations(goats, ({ many }) => ({
  battlesAsGoat1: many(battles, { relationName: "goat1_battles" }),
  battlesAsGoat2: many(battles, { relationName: "goat2_battles" }),
  votes: many(votes),
  wonBattles: many(battles, { relationName: "winner_battles" }),
}));

export const battleRelations = relations(battles, ({ one, many }) => ({
  goat1: one(goats, { 
    fields: [battles.goat1Id], 
    references: [goats.id],
    relationName: "goat1_battles"
  }),
  goat2: one(goats, { 
    fields: [battles.goat2Id], 
    references: [goats.id],
    relationName: "goat2_battles"
  }),
  winner: one(goats, { 
    fields: [battles.winnerId], 
    references: [goats.id],
    relationName: "winner_battles"
  }),
  votes: many(votes),
}));

export const voteRelations = relations(votes, ({ one }) => ({
  user: one(users, { fields: [votes.userId], references: [users.id] }),
  battle: one(battles, { fields: [votes.battleId], references: [battles.id] }),
  goat: one(goats, { fields: [votes.goatId], references: [goats.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
});

export const insertGoatSchema = createInsertSchema(goats).omit({
  id: true,
  createdAt: true,
  totalVotes: true,
  winRate: true,
});

export const insertBattleSchema = createInsertSchema(battles).omit({
  id: true,
  createdAt: true,
  goat1Votes: true,
  goat2Votes: true,
  totalVotes: true,
  winnerId: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertImpactProgramSchema = createInsertSchema(impactPrograms).omit({
  id: true,
  createdAt: true,
  fundedDate: true,
});

// Types
export type User = typeof users.$inferSelect;
export type UpsertUser = typeof users.$inferInsert;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Goat = typeof goats.$inferSelect;
export type InsertGoat = z.infer<typeof insertGoatSchema>;

export type Battle = typeof battles.$inferSelect;
export type InsertBattle = z.infer<typeof insertBattleSchema>;

export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;

export type ImpactProgram = typeof impactPrograms.$inferSelect;
export type InsertImpactProgram = z.infer<typeof insertImpactProgramSchema>;

// Extended types with relations
export type BattleWithGoats = Battle & {
  goat1: Goat;
  goat2: Goat;
  winner?: Goat;
};

export type GoatWithStats = Goat & {
  battleCount?: number;
  winCount?: number;
};

export type UserVote = {
  vote?: Vote;
};
