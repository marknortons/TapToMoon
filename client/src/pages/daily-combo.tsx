import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gift, Check, Zap, Gem, Rocket, Star, Crown, Flame } from "lucide-react";
import confetti from "canvas-confetti";
import { useTelegram } from "@/lib/telegram";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { DailyCombo } from "@shared/schema";

const AVAILABLE_CARDS = [
  { id: "card1", name: "Lightning", icon: Zap },
  { id: "card2", name: "Diamond", icon: Gem },
  { id: "card3", name: "Rocket", icon: Rocket },
  { id: "card4", name: "Star", icon: Star },
  { id: "card5", name: "Crown", icon: Crown },
  { id: "card6", name: "Fire", icon: Flame },
];

const REWARD_POINTS = 5000000;

export default function DailyCombo() {
  const { user: telegramUser } = useTelegram();
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [flippedCards, setFlippedCards] = useState<Set<string>>(new Set());

  const { data: todayCombo } = useQuery<DailyCombo | null>({
    queryKey: ["/api/daily-combo", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/daily-combo?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch daily combo");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const submitMutation = useMutation({
    mutationFn: async (cards: string[]) => {
      return apiRequest("POST", "/api/daily-combo", { 
        telegramId: telegramUser?.id,
        selectedCards: cards 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/daily-combo", telegramUser?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/user", telegramUser?.id] });
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 },
      });
    },
  });

  const handleCardClick = (cardId: string) => {
    if (todayCombo?.isCompleted) return;

    setFlippedCards(prev => new Set(prev).add(cardId));

    if (selectedCards.includes(cardId)) {
      setSelectedCards(prev => prev.filter(id => id !== cardId));
    } else if (selectedCards.length < 3) {
      setSelectedCards(prev => [...prev, cardId]);
    }
  };

  const handleSubmit = () => {
    if (selectedCards.length === 3) {
      submitMutation.mutate(selectedCards);
    }
  };

  const isCompleted = todayCombo?.isCompleted || false;

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-gaming gradient-text" data-testid="text-page-title">
            Daily Combo
          </h1>
          <p className="text-sm text-muted-foreground">
            Select 3 cards to earn {(REWARD_POINTS / 1000000).toFixed(1)}M points
          </p>
        </div>

        <Card className="p-6 bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/30">
          <div className="text-center space-y-4">
            <div className="p-4 rounded-full bg-primary/20 w-16 h-16 mx-auto flex items-center justify-center">
              <Gift className="w-8 h-8 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold font-gaming">
                {REWARD_POINTS.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Bonus Points</p>
            </div>
            {isCompleted && (
              <div className="flex items-center justify-center gap-2 text-success">
                <Check className="w-5 h-5" />
                <span className="font-semibold">Completed Today!</span>
              </div>
            )}
          </div>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((slot) => {
              const selectedCard = selectedCards[slot - 1];
              const CardIcon = selectedCard ? AVAILABLE_CARDS.find(c => c.id === selectedCard)?.icon : null;
              
              return (
                <div
                  key={slot}
                  className={`w-16 h-16 rounded-lg border-2 flex items-center justify-center ${
                    selectedCard
                      ? "border-primary bg-primary/20"
                      : "border-dashed border-muted-foreground/30"
                  }`}
                  data-testid={`slot-${slot}`}
                >
                  {CardIcon && <CardIcon className="w-8 h-8 text-primary" />}
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-4">
            {AVAILABLE_CARDS.map((card) => {
              const isSelected = selectedCards.includes(card.id);
              const isFlipped = flippedCards.has(card.id) || isCompleted;
              const CardIcon = card.icon;

              return (
                <Card
                  key={card.id}
                  className={`relative h-32 cursor-pointer transition-all ${
                    isSelected
                      ? "border-primary glow-effect scale-105"
                      : "hover-elevate active-elevate-2"
                  } ${isCompleted ? "opacity-50" : ""}`}
                  onClick={() => handleCardClick(card.id)}
                  data-testid={`card-${card.id}`}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    {isFlipped ? (
                      <div className="text-center space-y-2">
                        <CardIcon className="w-12 h-12 mx-auto text-primary" />
                        <p className="text-xs font-semibold">{card.name}</p>
                        {isSelected && (
                          <div className="absolute top-2 right-2">
                            <Check className="w-5 h-5 text-primary" />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg flex items-center justify-center">
                        <Gift className="w-12 h-12 text-primary" />
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <Button
            className="w-full font-gaming"
            size="lg"
            onClick={handleSubmit}
            disabled={selectedCards.length !== 3 || isCompleted || submitMutation.isPending}
            data-testid="button-submit-combo"
          >
            {submitMutation.isPending
              ? "Submitting..."
              : isCompleted
              ? "Come Back Tomorrow"
              : selectedCards.length === 3
              ? `Claim ${(REWARD_POINTS / 1000000).toFixed(1)}M Points`
              : `Select ${3 - selectedCards.length} More Card${3 - selectedCards.length !== 1 ? "s" : ""}`}
          </Button>
        </div>

        <Card className="p-4 bg-muted/30">
          <p className="text-sm text-muted-foreground text-center">
            The combo resets every 24 hours. Come back tomorrow for a new challenge!
          </p>
        </Card>
      </div>
    </div>
  );
}
