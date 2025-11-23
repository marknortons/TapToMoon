import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Copy, Gift, TrendingUp, Crown, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTelegram } from "@/lib/telegram";
import type { User } from "@shared/schema";

const REFERRAL_REWARDS = [
  { count: 5, reward: "Rare Drop +100%", icon: TrendingUp },
  { count: 20, reward: "Epic NFT Guaranteed", icon: Sparkles },
  { count: 50, reward: "Legendary NFT + King Badge", icon: Crown },
];

export default function Friends() {
  const { toast } = useToast();
  const { user: telegramUser } = useTelegram();
  const [copiedCode, setCopiedCode] = useState(false);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/user?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const { data: referrals = [] } = useQuery<User[]>({
    queryKey: ["/api/referrals", telegramUser?.id],
    queryFn: async () => {
      const response = await fetch(`/api/referrals?telegramId=${telegramUser?.id}`);
      if (!response.ok) throw new Error("Failed to fetch referrals");
      return response.json();
    },
    enabled: !!telegramUser,
  });

  const referralCode = user?.referralCode || "LOADING";
  const referralLink = `https://t.me/TapToMoonBot?start=${referralCode}`;
  const referralCount = user?.referralCount || 0;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    toast({
      title: "Copied!",
      description: "Referral link copied to clipboard",
    });
  };

  const handleShare = () => {
    const text = `Join me on TapToMoon and start earning! Use my referral link: ${referralLink}`;
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${encodeURIComponent(text)}`);
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-b from-background to-accent/5">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold font-gaming gradient-text" data-testid="text-page-title">
            Invite Friends
          </h1>
          <p className="text-sm text-muted-foreground">
            Earn 25% of your friends' points forever!
          </p>
        </div>

        <Card className="p-6 space-y-4 bg-gradient-to-br from-primary/10 to-accent/10 border-primary/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/20">
                <Users className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Friends</p>
                <p className="text-2xl font-bold font-gaming" data-testid="text-referral-count">
                  {referralCount}
                </p>
              </div>
            </div>
            <Gift className="w-12 h-12 text-accent/30" />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-medium">Your Referral Code</p>
            <div className="flex gap-2">
              <div className="flex-1 px-4 py-2 bg-background rounded-lg font-mono text-sm" data-testid="text-referral-code">
                {referralCode}
              </div>
              <Button
                variant="secondary"
                size="icon"
                onClick={handleCopyLink}
                data-testid="button-copy-code"
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <Button
            className="w-full font-gaming"
            size="lg"
            onClick={handleShare}
            data-testid="button-share-link"
          >
            <Users className="w-4 h-4 mr-2" />
            Share Invite Link
          </Button>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Referral Rewards</h2>
          {REFERRAL_REWARDS.map(({ count, reward, icon: Icon }) => {
            const isUnlocked = referralCount >= count;
            return (
              <Card
                key={count}
                className={`p-4 ${isUnlocked ? "border-success/50 bg-success/5" : ""}`}
                data-testid={`card-reward-${count}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${isUnlocked ? "bg-success/20" : "bg-muted"}`}>
                      <Icon className={`w-5 h-5 ${isUnlocked ? "text-success" : "text-muted-foreground"}`} />
                    </div>
                    <div>
                      <p className="font-semibold">{reward}</p>
                      <p className="text-sm text-muted-foreground">{count} friends required</p>
                    </div>
                  </div>
                  {isUnlocked && (
                    <Badge variant="default" className="bg-success">
                      Unlocked
                    </Badge>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Your Friends ({referrals.length})</h2>
          {referrals.length === 0 ? (
            <Card className="p-8 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No friends yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Share your link to start earning!
              </p>
            </Card>
          ) : (
            <div className="space-y-2">
              {referrals.map((friend, index) => (
                <Card key={friend.id} className="p-4" data-testid={`card-friend-${index}`}>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary/20 text-primary font-semibold">
                        {friend.firstName?.[0]}{friend.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate" data-testid={`text-friend-name-${index}`}>
                        {friend.firstName} {friend.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {friend.points.toLocaleString()} points
                      </p>
                    </div>
                    <Badge variant="secondary">
                      +{Math.floor(friend.points * 0.25).toLocaleString()}
                    </Badge>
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
