import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatCard } from "@/components/StatCard";
import { Coins, Users, Sparkles, TrendingUp, Zap, Crown } from "lucide-react";
import { useTelegram } from "@/lib/telegram";
import type { User, Nft } from "@shared/schema";

export default function Profile() {
  const { user: telegramUser } = useTelegram();
  
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/user?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const { data: nfts = [] } = useQuery<Nft[]>({
    queryKey: ["/api/nfts", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/nfts?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch NFTs");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  const rarityCount = nfts.reduce((acc, nft) => {
    acc[nft.rarity] = (acc[nft.rarity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background to-primary/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <Card className="p-6 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30">
          <div className="flex items-center gap-4">
            <Avatar className="w-20 h-20 ring-2 ring-primary">
              <AvatarFallback className="bg-primary/20 text-primary text-2xl font-bold">
                {user.firstName?.[0]}{user.lastName?.[0] || user.firstName?.[1]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold font-gaming truncate" data-testid="text-user-name">
                {user.firstName} {user.lastName}
              </h1>
              {user.username && (
                <p className="text-sm text-muted-foreground" data-testid="text-username">
                  @{user.username}
                </p>
              )}
              <div className="flex items-center gap-2 mt-2">
                {user.referralCount >= 50 && (
                  <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-warning/20 text-warning text-xs font-semibold">
                    <Crown className="w-3 h-3" />
                    King
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Statistics</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={Coins}
              label="Total Points"
              value={user.points.toLocaleString()}
              iconColor="text-warning"
              testId="stat-total-points"
            />
            <StatCard
              icon={Users}
              label="Friends Invited"
              value={user.referralCount}
              iconColor="text-accent"
              testId="stat-referrals"
            />
            <StatCard
              icon={Sparkles}
              label="NFTs Collected"
              value={nfts.length}
              iconColor="text-secondary"
              testId="stat-nfts"
            />
            <StatCard
              icon={TrendingUp}
              label="Multitap Level"
              value={`${user.multitapLevel}x`}
              iconColor="text-primary"
              testId="stat-multitap"
            />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Upgrades</h2>
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/20">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Multitap</p>
                  <p className="text-sm text-muted-foreground">
                    Level {user.multitapLevel}
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold font-gaming" data-testid="text-multitap-value">
                {user.multitapLevel}x
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/20">
                  <Zap className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <p className="font-semibold">Energy Limit</p>
                  <p className="text-sm text-muted-foreground">
                    Level {user.energyLimitLevel}
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold font-gaming" data-testid="text-energy-limit">
                {user.maxEnergy}
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/20">
                  <Zap className="w-5 h-5 text-success fill-success" />
                </div>
                <div>
                  <p className="font-semibold">Recharging Speed</p>
                  <p className="text-sm text-muted-foreground">
                    Level {user.rechargingSpeedLevel}
                  </p>
                </div>
              </div>
              <p className="text-lg font-bold font-gaming">
                {6 * user.rechargingSpeedLevel}/s
              </p>
            </div>
          </Card>
        </div>

        {nfts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold">NFT Collection Summary</h2>
            <Card className="p-4">
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(rarityCount).map(([rarity, count]) => (
                  <div key={rarity} className="flex items-center justify-between p-3 rounded-lg bg-muted">
                    <span className="font-semibold">{rarity}</span>
                    <span className="text-lg font-bold font-gaming">{count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        <Card className="p-4 bg-gradient-to-r from-primary/5 to-accent/5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Member Since</p>
            <p className="text-xs text-muted-foreground">
              {new Date(user.createdAt).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
