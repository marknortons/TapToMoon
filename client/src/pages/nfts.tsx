import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Gift, Clock } from "lucide-react";
import confetti from "canvas-confetti";
import { useTelegram } from "@/lib/telegram";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Nft, NftRarity } from "@shared/schema";

const RARITY_CONFIG: Record<NftRarity, { color: string; gradient: string; probability: number }> = {
  Common: { 
    color: "text-gray-400", 
    gradient: "from-gray-400/20 to-gray-500/20",
    probability: 80,
  },
  Rare: { 
    color: "text-blue-400", 
    gradient: "from-blue-400/20 to-blue-600/20",
    probability: 15,
  },
  Epic: { 
    color: "text-purple-400", 
    gradient: "from-purple-400/20 to-purple-600/20",
    probability: 4.9,
  },
  Legendary: { 
    color: "text-warning", 
    gradient: "from-warning/20 to-orange-600/20",
    probability: 0.1,
  },
};

export default function NFTs() {
  const { user: telegramUser } = useTelegram();
  const [isDropping, setIsDropping] = useState(false);
  const [droppedNft, setDroppedNft] = useState<Nft | null>(null);

  const { data: nfts = [] } = useQuery<Nft[]>({
    queryKey: ["/api/nfts", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/nfts?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch NFTs");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const { data: canDrop = true } = useQuery<boolean>({
    queryKey: ["/api/nfts/can-drop", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/nfts/can-drop?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to check drop availability");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const dropMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/nfts/drop", { telegramId: telegramUser?.id });
    },
    onSuccess: (data: Nft) => {
      setDroppedNft(data);
      queryClient.invalidateQueries({ queryKey: ["/api/nfts", telegramUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/nfts/can-drop", telegramUser?.id] });

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#a855f7', '#06b6d4', '#f59e0b', '#ec4899'],
      });

      setTimeout(() => setDroppedNft(null), 5000);
    },
  });

  const handleDrop = () => {
    if (!canDrop || isDropping) return;
    setIsDropping(true);
    setTimeout(() => {
      dropMutation.mutate();
      setIsDropping(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background to-secondary/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-gaming gradient-text" data-testid="text-page-title">
            NFT Collection
          </h1>
          <p className="text-sm text-muted-foreground">
            Drop rare NFTs every 24 hours
          </p>
        </div>

        <Card className="p-6 space-y-4 bg-gradient-to-br from-secondary/10 to-primary/10 border-secondary/30">
          <div className="text-center space-y-4">
            {isDropping ? (
              <div className="py-12">
                <div className="relative">
                  <Gift className="w-24 h-24 text-primary mx-auto animate-bounce" />
                  <div className="absolute inset-0 shimmer rounded-full" />
                </div>
                <p className="text-lg font-semibold mt-4">Opening your NFT...</p>
              </div>
            ) : droppedNft ? (
              <div className="py-12 space-y-4">
                <div className={`p-8 rounded-xl bg-gradient-to-br ${RARITY_CONFIG[droppedNft.rarity as NftRarity].gradient} glow-effect`}>
                  <Sparkles className={`w-24 h-24 mx-auto ${RARITY_CONFIG[droppedNft.rarity as NftRarity].color}`} />
                </div>
                <div>
                  <Badge className={RARITY_CONFIG[droppedNft.rarity as NftRarity].color}>
                    {droppedNft.rarity}
                  </Badge>
                  <p className="text-xl font-bold mt-2">{droppedNft.name}</p>
                </div>
              </div>
            ) : (
              <>
                <div className="p-8 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
                  <Gift className="w-24 h-24 text-primary mx-auto" />
                </div>
                <div className="space-y-2">
                  <p className="text-lg font-semibold">Free NFT Drop</p>
                  {canDrop ? (
                    <p className="text-sm text-success">Available now!</p>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      Next drop in 23:45:12
                    </div>
                  )}
                </div>
              </>
            )}

            {!droppedNft && (
              <Button
                className="w-full font-gaming"
                size="lg"
                onClick={handleDrop}
                disabled={!canDrop || isDropping}
                data-testid="button-drop-nft"
              >
                {isDropping ? "Opening..." : canDrop ? "Open NFT Drop" : "Come Back Tomorrow"}
              </Button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-4 border-t">
            {Object.entries(RARITY_CONFIG).map(([rarity, config]) => (
              <div key={rarity} className="text-center">
                <p className={`text-xs font-semibold ${config.color}`}>{rarity}</p>
                <p className="text-xs text-muted-foreground">{config.probability}%</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Collection ({nfts.length})</h2>
          {nfts.length === 0 ? (
            <Card className="p-8 text-center">
              <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No NFTs yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Open your first drop to start collecting!
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-3 gap-3">
              {nfts.map((nft, index) => (
                <Card
                  key={nft.id}
                  className={`p-4 bg-gradient-to-br ${RARITY_CONFIG[nft.rarity as NftRarity].gradient}`}
                  data-testid={`card-nft-${index}`}
                >
                  <div className="space-y-2">
                    <Sparkles className={`w-12 h-12 mx-auto ${RARITY_CONFIG[nft.rarity as NftRarity].color}`} />
                    <div className="text-center">
                      <Badge variant="secondary" className="text-xs mb-1">
                        {nft.rarity}
                      </Badge>
                      <p className="text-xs font-semibold truncate" data-testid={`text-nft-name-${index}`}>
                        {nft.name}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
