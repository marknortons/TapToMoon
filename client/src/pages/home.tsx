import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { EnergyBar } from "@/components/EnergyBar";
import { Coins, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import confetti from "canvas-confetti";
import { useTelegram } from "@/lib/telegram";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

export default function Home() {
  const { user: telegramUser } = useTelegram();
  const [tapAnimation, setTapAnimation] = useState(false);
  const [floatingPoints, setFloatingPoints] = useState<Array<{ id: number; x: number; y: number; points: number }>>([]);
  const [pointCounter, setPointCounter] = useState(0);

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/user", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/user?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const tapMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/tap", { telegramId: telegramUser?.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user", telegramUser?.id] });
    },
  });

  const multitap = user?.multitapLevel || 1;
  const currentEnergy = user?.energy || 1000;
  const maxEnergy = user?.maxEnergy || 1000;
  const points = user?.points || 0;

  useEffect(() => {
    if (!telegramUser) return;
    
    const interval = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: ["/api/user", telegramUser.id] });
    }, 5000);

    return () => clearInterval(interval);
  }, [telegramUser]);

  const handleTap = useCallback((e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (currentEnergy < 1) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    setTapAnimation(true);
    setTimeout(() => setTapAnimation(false), 300);

    const id = Date.now();
    setFloatingPoints(prev => [...prev, { id, x, y, points: multitap }]);
    setTimeout(() => {
      setFloatingPoints(prev => prev.filter(p => p.id !== id));
    }, 1000);

    setPointCounter(prev => prev + multitap);

    if (Math.random() < 0.1) {
      confetti({
        particleCount: 20,
        spread: 60,
        origin: { 
          x: clientX / window.innerWidth, 
          y: clientY / window.innerHeight 
        },
        colors: ['#a855f7', '#06b6d4', '#f59e0b'],
      });
    }

    tapMutation.mutate();
  }, [currentEnergy, multitap, tapMutation]);

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background via-background to-primary/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Coins className="w-8 h-8 text-warning" />
            <h1 className="text-5xl font-bold font-gaming gradient-text" data-testid="text-points">
              {points.toLocaleString()}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">Total Points</p>
        </div>

        <EnergyBar current={currentEnergy} max={maxEnergy} />

        <div
          className={`relative flex items-center justify-center h-[400px] ${tapAnimation ? "tap-pulse" : ""}`}
          onTouchStart={handleTap}
          onClick={handleTap}
          data-testid="button-tap-coin"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 rounded-full blur-3xl" />
          <div className="relative w-64 h-64 rounded-full bg-gradient-to-br from-primary via-accent to-secondary flex items-center justify-center cursor-pointer hover:scale-105 active:scale-95 transition-transform glow-effect">
            <div className="w-56 h-56 rounded-full bg-gradient-to-br from-background/80 to-background/60 flex items-center justify-center">
              <Coins className="w-32 h-32 text-warning coin-spin" />
            </div>
          </div>

          {floatingPoints.map(({ id, x, y, points }) => (
            <div
              key={id}
              className="absolute text-2xl font-bold text-accent pointer-events-none animate-ping"
              style={{ 
                left: `${x}px`, 
                top: `${y}px`,
                animation: "floatUp 1s ease-out forwards"
              }}
              data-testid="text-floating-points"
            >
              +{points}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          {multitap > 1 && (
            <Badge variant="secondary" className="gap-2" data-testid="badge-multitap">
              <TrendingUp className="w-4 h-4" />
              {multitap}x Multitap
            </Badge>
          )}
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Tap the coin to earn points!
        </div>
      </div>

      <style>{`
        @keyframes floatUp {
          0% {
            opacity: 1;
            transform: translateY(0);
          }
          100% {
            opacity: 0;
            transform: translateY(-100px);
          }
        }
      `}</style>
    </div>
  );
}
