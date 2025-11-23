import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import type { NftRarity } from "@shared/schema";

function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

function calculateEnergyRecovery(user: any): { energy: number; lastUpdate: Date } {
  const now = new Date();
  const lastUpdate = new Date(user.lastEnergyUpdate);
  const secondsElapsed = Math.floor((now.getTime() - lastUpdate.getTime()) / 1000);
  
  const recoveryRate = 6 * user.rechargingSpeedLevel;
  const recoveredEnergy = secondsElapsed * recoveryRate;
  const newEnergy = Math.min(user.energy + recoveredEnergy, user.maxEnergy);
  
  return { energy: newEnergy, lastUpdate: now };
}

function dropNft(): { rarity: NftRarity; name: string } {
  const random = Math.random() * 100;
  
  if (random < 0.1) {
    return { 
      rarity: "Legendary", 
      name: `Legendary ${["Dragon", "Phoenix", "Unicorn", "Griffin"][Math.floor(Math.random() * 4)]}` 
    };
  } else if (random < 5) {
    return { 
      rarity: "Epic", 
      name: `Epic ${["Warrior", "Mage", "Assassin", "Paladin"][Math.floor(Math.random() * 4)]}` 
    };
  } else if (random < 20) {
    return { 
      rarity: "Rare", 
      name: `Rare ${["Knight", "Archer", "Wizard", "Monk"][Math.floor(Math.random() * 4)]}` 
    };
  } else {
    return { 
      rarity: "Common", 
      name: `Common ${["Sword", "Shield", "Potion", "Scroll"][Math.floor(Math.random() * 4)]}` 
    };
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/user", async (req, res) => {
    try {
      const telegramId = req.query.telegramId as string || "123456789";
      
      let user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        user = await storage.createUser({
          telegramId,
          username: `user${telegramId}`,
          firstName: "Test",
          lastName: "User",
          photoUrl: null,
          points: 0,
          energy: 1000,
          maxEnergy: 1000,
          multitapLevel: 1,
          energyLimitLevel: 1,
          rechargingSpeedLevel: 1,
          referredBy: null,
          referralCode: generateReferralCode(),
          referralCount: 0,
        });
      } else {
        const { energy, lastUpdate } = calculateEnergyRecovery(user);
        if (energy !== user.energy) {
          user = await storage.updateUser(user.id, { 
            energy, 
            lastEnergyUpdate: lastUpdate 
          }) || user;
        }
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error in /api/user:", error);
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.post("/api/tap", async (req, res) => {
    try {
      const telegramId = req.body.telegramId as string || "123456789";
      
      let user = await storage.getUserByTelegramId(telegramId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const { energy, lastUpdate } = calculateEnergyRecovery(user);
      
      if (energy < 1) {
        return res.status(400).json({ error: "Not enough energy" });
      }

      const pointsEarned = user.multitapLevel;
      const newEnergy = energy - 1;
      const newPoints = user.points + pointsEarned;

      user = await storage.updateUser(user.id, {
        points: newPoints,
        energy: newEnergy,
        lastEnergyUpdate: lastUpdate,
      }) || user;

      if (user.referredBy) {
        const referrer = await storage.getUser(user.referredBy);
        if (referrer) {
          const bonusPoints = Math.floor(pointsEarned * 0.25);
          await storage.updateUser(referrer.id, {
            points: referrer.points + bonusPoints,
          });
        }
      }

      res.json({ success: true, points: newPoints, energy: newEnergy });
    } catch (error) {
      console.error("Error in /api/tap:", error);
      res.status(500).json({ error: "Failed to process tap" });
    }
  });

  app.get("/api/referrals", async (req, res) => {
    try {
      const telegramId = req.query.telegramId as string || "123456789";
      const user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const referrals = await storage.getReferredUsers(user.id);
      res.json(referrals);
    } catch (error) {
      console.error("Error in /api/referrals:", error);
      res.status(500).json({ error: "Failed to get referrals" });
    }
  });

  app.get("/api/nfts", async (req, res) => {
    try {
      const telegramId = req.query.telegramId as string || "123456789";
      const user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const nfts = await storage.getUserNfts(user.id);
      res.json(nfts);
    } catch (error) {
      console.error("Error in /api/nfts:", error);
      res.status(500).json({ error: "Failed to get NFTs" });
    }
  });

  app.get("/api/nfts/can-drop", async (req, res) => {
    try {
      const telegramId = req.query.telegramId as string || "123456789";
      const user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const nftDrop = await storage.getUserNftDrop(user.id);
      
      if (!nftDrop) {
        return res.json(true);
      }

      const now = new Date();
      const lastDrop = new Date(nftDrop.lastDropAt);
      const hoursSinceLastDrop = (now.getTime() - lastDrop.getTime()) / (1000 * 60 * 60);
      
      res.json(hoursSinceLastDrop >= 24);
    } catch (error) {
      console.error("Error in /api/nfts/can-drop:", error);
      res.status(500).json({ error: "Failed to check drop availability" });
    }
  });

  app.post("/api/nfts/drop", async (req, res) => {
    try {
      const telegramId = req.body.telegramId as string || "123456789";
      const user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      let nftDrop = await storage.getUserNftDrop(user.id);
      
      if (nftDrop) {
        const now = new Date();
        const lastDrop = new Date(nftDrop.lastDropAt);
        const hoursSinceLastDrop = (now.getTime() - lastDrop.getTime()) / (1000 * 60 * 60);
        
        if (hoursSinceLastDrop < 24) {
          return res.status(400).json({ error: "Must wait 24 hours between drops" });
        }
        
        await storage.updateNftDrop(nftDrop.id, { lastDropAt: now });
      } else {
        await storage.createNftDrop({ userId: user.id });
      }

      const { rarity, name } = dropNft();
      const nft = await storage.createNft({
        userId: user.id,
        rarity,
        name,
        imageUrl: null,
      });

      res.json(nft);
    } catch (error) {
      console.error("Error in /api/nfts/drop:", error);
      res.status(500).json({ error: "Failed to drop NFT" });
    }
  });

  app.get("/api/daily-combo", async (req, res) => {
    try {
      const telegramId = req.query.telegramId as string || "123456789";
      const user = await storage.getUserByTelegramId(telegramId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = new Date().toISOString().split('T')[0];
      const combo = await storage.getDailyCombo(user.id, today);
      
      res.json(combo || null);
    } catch (error) {
      console.error("Error in /api/daily-combo:", error);
      res.status(500).json({ error: "Failed to get daily combo" });
    }
  });

  app.post("/api/daily-combo", async (req, res) => {
    try {
      const telegramId = req.body.telegramId as string || "123456789";
      const { selectedCards } = req.body;
      
      const user = await storage.getUserByTelegramId(telegramId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const today = new Date().toISOString().split('T')[0];
      let combo = await storage.getDailyCombo(user.id, today);
      
      if (combo?.isCompleted) {
        return res.status(400).json({ error: "Already completed today" });
      }

      if (!combo) {
        combo = await storage.createDailyCombo({
          userId: user.id,
          date: today,
          selectedCards,
          isCompleted: true,
        });
      } else {
        combo = await storage.updateDailyCombo(combo.id, {
          selectedCards,
          isCompleted: true,
          completedAt: new Date(),
        }) || combo;
      }

      const rewardPoints = 5000000;
      await storage.updateUser(user.id, {
        points: user.points + rewardPoints,
      });

      res.json({ success: true, combo });
    } catch (error) {
      console.error("Error in /api/daily-combo:", error);
      res.status(500).json({ error: "Failed to submit combo" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
