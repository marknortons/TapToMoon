import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Zap, TrendingUp, Battery, Clock, Bot, Sparkles, Gift, Package } from "lucide-react";
import { useTelegram } from "@/lib/telegram";
import type { User, BoostItem } from "@shared/schema";

const BOOST_ITEMS: BoostItem[] = [
  {
    id: "full_energy",
    name: "Full Energy",
    description: "Instantly restore all energy",
    price: 0.05,
    type: "instant",
    icon: "battery",
  },
  {
    id: "energy_limit",
    name: "Energy Limit +100%",
    description: "Double your energy capacity for 24h",
    price: 0.25,
    type: "timed",
    duration: 24,
    value: 100,
    icon: "battery",
  },
  {
    id: "multitap_boost",
    name: "Multitap x10",
    description: "10x points per tap for 24h",
    price: 0.6,
    type: "timed",
    duration: 24,
    value: 10,
    icon: "trending-up",
  },
  {
    id: "turbo_mining",
    name: "Turbo Mining 50x",
    description: "Earn 50x faster for 12 hours",
    price: 1.5,
    type: "timed",
    duration: 12,
    value: 50,
    icon: "zap",
  },
  {
    id: "auto_tap",
    name: "Auto Tap Bot",
    description: "Auto-tap for 8 hours while offline",
    price: 0.3,
    type: "timed",
    duration: 8,
    icon: "bot",
  },
  {
    id: "lucky_charm_1",
    name: "Lucky Charm Tier 1",
    description: "NFT Drop Rate +30% (Permanent)",
    price: 0.3,
    type: "permanent",
    value: 30,
    icon: "sparkles",
  },
  {
    id: "lucky_charm_5",
    name: "Lucky Charm Tier 5",
    description: "NFT Drop Rate +300% (Permanent)",
    price: 10,
    type: "permanent",
    value: 300,
    icon: "sparkles",
  },
  {
    id: "nft_ticket",
    name: "Guaranteed Rare NFT",
    description: "Get a guaranteed rare NFT on next drop",
    price: 3.5,
    type: "instant",
    icon: "gift",
  },
  {
    id: "all_in_one",
    name: "All-in-One Pack",
    description: "50x 24h + Tier 5 Charm + 10x Full Energy",
    price: 4.9,
    type: "bundle",
    icon: "package",
  },
];

const iconMap = {
  battery: Battery,
  "trending-up": TrendingUp,
  zap: Zap,
  bot: Bot,
  sparkles: Sparkles,
  gift: Gift,
  package: Package,
};

export default function Boosts() {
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

  const handlePurchase = (item: BoostItem) => {
    alert(`Purchase ${item.name} for ${item.price} TON (Demo Mode - Real TON integration coming soon)`);
  };

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background to-primary/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-gaming gradient-text" data-testid="text-page-title">
            Boost Shop
          </h1>
          <p className="text-sm text-muted-foreground">
            Supercharge your earning with premium boosts
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {BOOST_ITEMS.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap];
            const isPremium = item.price >= 1;

            return (
              <Card
                key={item.id}
                className={`p-4 space-y-3 ${isPremium ? "border-primary/50 glow-effect" : ""}`}
                data-testid={`card-boost-${item.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-lg ${isPremium ? "bg-primary/20" : "bg-accent/20"}`}>
                    <Icon className={`w-6 h-6 ${isPremium ? "text-primary" : "text-accent"}`} />
                  </div>
                  {item.type === "permanent" && (
                    <Badge variant="secondary" className="text-xs">
                      Permanent
                    </Badge>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="font-semibold text-sm line-clamp-2" data-testid={`text-boost-name-${item.id}`}>
                    {item.name}
                  </h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {item.description}
                  </p>
                </div>

                {item.duration && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {item.duration}h
                  </div>
                )}

                <Button
                  className="w-full font-gaming"
                  variant={isPremium ? "default" : "secondary"}
                  size="sm"
                  onClick={() => handlePurchase(item)}
                  data-testid={`button-purchase-${item.id}`}
                >
                  {item.price} TON
                </Button>
              </Card>
            );
          })}
        </div>

        <Card className="p-4 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/30">
          <div className="space-y-2">
            <h3 className="font-semibold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              TON Wallet Connected
            </h3>
            <p className="text-sm text-muted-foreground">
              Purchases are processed instantly via TON blockchain. All boosts activate immediately after payment confirmation.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}
