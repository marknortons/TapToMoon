import { 
  type User, 
  type InsertUser,
  type Boost,
  type InsertBoost,
  type Nft,
  type InsertNft,
  type DailyCombo,
  type InsertDailyCombo,
  type NftDrop,
  type InsertNftDrop,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByTelegramId(telegramId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getUserBoosts(userId: string): Promise<Boost[]>;
  createBoost(boost: InsertBoost): Promise<Boost>;
  
  getUserNfts(userId: string): Promise<Nft[]>;
  createNft(nft: InsertNft): Promise<Nft>;
  
  getUserNftDrop(userId: string): Promise<NftDrop | undefined>;
  createNftDrop(drop: InsertNftDrop): Promise<NftDrop>;
  updateNftDrop(id: string, updates: Partial<NftDrop>): Promise<NftDrop | undefined>;
  
  getDailyCombo(userId: string, date: string): Promise<DailyCombo | undefined>;
  createDailyCombo(combo: InsertDailyCombo): Promise<DailyCombo>;
  updateDailyCombo(id: string, updates: Partial<DailyCombo>): Promise<DailyCombo | undefined>;
  
  getReferredUsers(referrerId: string): Promise<User[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private boosts: Map<string, Boost>;
  private nfts: Map<string, Nft>;
  private nftDrops: Map<string, NftDrop>;
  private dailyCombos: Map<string, DailyCombo>;

  constructor() {
    this.users = new Map();
    this.boosts = new Map();
    this.nfts = new Map();
    this.nftDrops = new Map();
    this.dailyCombos = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByTelegramId(telegramId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.telegramId === telegramId,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: now,
      lastEnergyUpdate: now,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getUserBoosts(userId: string): Promise<Boost[]> {
    return Array.from(this.boosts.values()).filter(
      (boost) => boost.userId === userId,
    );
  }

  async createBoost(insertBoost: InsertBoost): Promise<Boost> {
    const id = randomUUID();
    const boost: Boost = { 
      ...insertBoost, 
      id,
      purchasedAt: new Date(),
    };
    this.boosts.set(id, boost);
    return boost;
  }

  async getUserNfts(userId: string): Promise<Nft[]> {
    return Array.from(this.nfts.values()).filter(
      (nft) => nft.userId === userId,
    );
  }

  async createNft(insertNft: InsertNft): Promise<Nft> {
    const id = randomUUID();
    const nft: Nft = { 
      ...insertNft, 
      id,
      droppedAt: new Date(),
    };
    this.nfts.set(id, nft);
    return nft;
  }

  async getUserNftDrop(userId: string): Promise<NftDrop | undefined> {
    return Array.from(this.nftDrops.values()).find(
      (drop) => drop.userId === userId,
    );
  }

  async createNftDrop(insertDrop: InsertNftDrop): Promise<NftDrop> {
    const id = randomUUID();
    const drop: NftDrop = { 
      ...insertDrop, 
      id,
      lastDropAt: new Date(),
    };
    this.nftDrops.set(id, drop);
    return drop;
  }

  async updateNftDrop(id: string, updates: Partial<NftDrop>): Promise<NftDrop | undefined> {
    const drop = this.nftDrops.get(id);
    if (!drop) return undefined;
    
    const updatedDrop = { ...drop, ...updates };
    this.nftDrops.set(id, updatedDrop);
    return updatedDrop;
  }

  async getDailyCombo(userId: string, date: string): Promise<DailyCombo | undefined> {
    return Array.from(this.dailyCombos.values()).find(
      (combo) => combo.userId === userId && combo.date === date,
    );
  }

  async createDailyCombo(insertCombo: InsertDailyCombo): Promise<DailyCombo> {
    const id = randomUUID();
    const combo: DailyCombo = { 
      ...insertCombo, 
      id,
      completedAt: null,
    };
    this.dailyCombos.set(id, combo);
    return combo;
  }

  async updateDailyCombo(id: string, updates: Partial<DailyCombo>): Promise<DailyCombo | undefined> {
    const combo = this.dailyCombos.get(id);
    if (!combo) return undefined;
    
    const updatedCombo = { ...combo, ...updates };
    this.dailyCombos.set(id, updatedCombo);
    return updatedCombo;
  }

  async getReferredUsers(referrerId: string): Promise<User[]> {
    return Array.from(this.users.values()).filter(
      (user) => user.referredBy === referrerId,
    );
  }
}

export const storage = new MemStorage();
