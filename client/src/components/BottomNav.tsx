import { Link, useLocation } from "wouter";
import { Home, Zap, Users, Sparkles, User } from "lucide-react";

const navItems = [
  { path: "/", icon: Home, label: "Home" },
  { path: "/boosts", icon: Zap, label: "Boosts" },
  { path: "/friends", icon: Users, label: "Friends" },
  { path: "/nfts", icon: Sparkles, label: "NFTs" },
  { path: "/profile", icon: User, label: "Profile" },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50"
      data-testid="nav-bottom"
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location === path;
          return (
            <Link key={path} href={path}>
              <button
                className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-lg transition-all ${
                  isActive 
                    ? "text-primary scale-105" 
                    : "text-muted-foreground hover-elevate active-elevate-2"
                }`}
                data-testid={`button-nav-${label.toLowerCase()}`}
              >
                <Icon className={`w-6 h-6 ${isActive ? "glow-effect" : ""}`} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
