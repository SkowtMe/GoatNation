import {
  users,
  goats,
  battles,
  votes,
  impactPrograms,
  type User,
  type UpsertUser,
  type Goat,
  type InsertGoat,
  type Battle,
  type InsertBattle,
  type BattleWithGoats,
  type Vote,
  type InsertVote,
  type ImpactProgram,
  type InsertImpactProgram,
  type GoatWithStats,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, and, sql, count } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  updateUserSubscription(userId: string, tier: string, status: string): Promise<User>;
  
  // GOAT operations
  getAllGoats(): Promise<GoatWithStats[]>;
  getGoatsBySearch(search: string): Promise<Goat[]>;
  getGoatsBySport(sport: string): Promise<Goat[]>;
  getGoat(id: string): Promise<Goat | undefined>;
  createGoat(goat: InsertGoat): Promise<Goat>;
  updateGoatStats(goatId: string, totalVotes: number, winRate: number): Promise<void>;
  
  // Battle operations
  getActiveBattles(): Promise<BattleWithGoats[]>;
  getBattle(id: string): Promise<BattleWithGoats | undefined>;
  createBattle(battle: InsertBattle): Promise<Battle>;
  updateBattleVotes(battleId: string, goat1Votes: number, goat2Votes: number): Promise<void>;
  endBattle(battleId: string, winnerId: string): Promise<void>;
  
  // Voting operations
  getUserVoteForBattle(userId: string, battleId: string): Promise<Vote | undefined>;
  createVote(vote: InsertVote): Promise<Vote>;
  getBattleVotes(battleId: string): Promise<Vote[]>;
  
  // Impact operations
  getAllImpactPrograms(): Promise<ImpactProgram[]>;
  createImpactProgram(program: InsertImpactProgram): Promise<ImpactProgram>;
  getImpactStats(): Promise<{
    totalPrograms: number;
    totalFunded: number;
    totalYouthImpacted: number;
    totalMembers: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        stripeCustomerId: customerId, 
        stripeSubscriptionId: subscriptionId,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserSubscription(userId: string, tier: string, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        subscriptionTier: tier as any, 
        subscriptionStatus: status as any,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // GOAT operations
  async getAllGoats(): Promise<GoatWithStats[]> {
    const result = await db
      .select({
        id: goats.id,
        name: goats.name,
        sport: goats.sport,
        description: goats.description,
        imageUrl: goats.imageUrl,
        goatScore: goats.goatScore,
        achievements: goats.achievements,
        championships: goats.championships,
        totalVotes: goats.totalVotes,
        winRate: goats.winRate,
        createdAt: goats.createdAt,
        battleCount: count(battles.id),
      })
      .from(goats)
      .leftJoin(battles, eq(goats.id, battles.goat1Id))
      .groupBy(goats.id)
      .orderBy(desc(goats.goatScore));
    
    return result;
  }

  async getGoatsBySearch(search: string): Promise<Goat[]> {
    return await db
      .select()
      .from(goats)
      .where(sql`${goats.name} ILIKE ${`%${search}%`}`)
      .orderBy(desc(goats.goatScore));
  }

  async getGoatsBySport(sport: string): Promise<Goat[]> {
    return await db
      .select()
      .from(goats)
      .where(eq(goats.sport, sport))
      .orderBy(desc(goats.goatScore));
  }

  async getGoat(id: string): Promise<Goat | undefined> {
    const [goat] = await db.select().from(goats).where(eq(goats.id, id));
    return goat;
  }

  async createGoat(goatData: InsertGoat): Promise<Goat> {
    const [goat] = await db.insert(goats).values(goatData).returning();
    return goat;
  }

  async updateGoatStats(goatId: string, totalVotes: number, winRate: number): Promise<void> {
    await db
      .update(goats)
      .set({ totalVotes, winRate: winRate.toString() })
      .where(eq(goats.id, goatId));
  }

  // Battle operations
  async getActiveBattles(): Promise<BattleWithGoats[]> {
    const battleRecords = await db
      .select()
      .from(battles)
      .where(eq(battles.status, "active"))
      .orderBy(desc(battles.createdAt));

    const battlesWithGoats: BattleWithGoats[] = [];
    
    for (const battle of battleRecords) {
      const goat1 = await this.getGoat(battle.goat1Id);
      const goat2 = await this.getGoat(battle.goat2Id);
      
      if (goat1 && goat2) {
        battlesWithGoats.push({
          ...battle,
          goat1,
          goat2,
        });
      }
    }
    
    return battlesWithGoats;
  }

  async getBattle(id: string): Promise<BattleWithGoats | undefined> {
    const [battle] = await db
      .select()
      .from(battles)
      .where(eq(battles.id, id));
      
    if (!battle) return undefined;
    
    const goat1 = await this.getGoat(battle.goat1Id);
    const goat2 = await this.getGoat(battle.goat2Id);
    
    if (!goat1 || !goat2) return undefined;
    
    return {
      ...battle,
      goat1,
      goat2,
    };
  }

  async createBattle(battleData: InsertBattle): Promise<Battle> {
    const [battle] = await db.insert(battles).values(battleData).returning();
    return battle;
  }

  async updateBattleVotes(battleId: string, goat1Votes: number, goat2Votes: number): Promise<void> {
    await db
      .update(battles)
      .set({ 
        goat1Votes, 
        goat2Votes, 
        totalVotes: goat1Votes + goat2Votes 
      })
      .where(eq(battles.id, battleId));
  }

  async endBattle(battleId: string, winnerId: string): Promise<void> {
    await db
      .update(battles)
      .set({ status: "ended", winnerId })
      .where(eq(battles.id, battleId));
  }

  // Voting operations
  async getUserVoteForBattle(userId: string, battleId: string): Promise<Vote | undefined> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(and(eq(votes.userId, userId), eq(votes.battleId, battleId)));
    return vote;
  }

  async createVote(voteData: InsertVote): Promise<Vote> {
    const [vote] = await db.insert(votes).values(voteData).returning();
    return vote;
  }

  async getBattleVotes(battleId: string): Promise<Vote[]> {
    return await db
      .select()
      .from(votes)
      .where(eq(votes.battleId, battleId));
  }

  // Impact operations
  async getAllImpactPrograms(): Promise<ImpactProgram[]> {
    return await db
      .select()
      .from(impactPrograms)
      .orderBy(desc(impactPrograms.fundedDate));
  }

  async createImpactProgram(programData: InsertImpactProgram): Promise<ImpactProgram> {
    const [program] = await db.insert(impactPrograms).values(programData).returning();
    return program;
  }

  async getImpactStats(): Promise<{
    totalPrograms: number;
    totalFunded: number;
    totalYouthImpacted: number;
    totalMembers: number;
  }> {
    const [programStats] = await db
      .select({
        totalPrograms: count(impactPrograms.id),
        totalFunded: sql<number>`COALESCE(SUM(${impactPrograms.amountFunded}), 0)`,
        totalYouthImpacted: sql<number>`COALESCE(SUM(${impactPrograms.youthImpacted}), 0)`,
      })
      .from(impactPrograms);

    const [memberStats] = await db
      .select({
        totalMembers: count(users.id),
      })
      .from(users)
      .where(sql`${users.subscriptionStatus} = 'active'`);

    return {
      totalPrograms: programStats.totalPrograms,
      totalFunded: Number(programStats.totalFunded),
      totalYouthImpacted: programStats.totalYouthImpacted,
      totalMembers: memberStats.totalMembers,
    };
  }
}

export const storage = new DatabaseStorage();
