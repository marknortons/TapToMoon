import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TelegramProvider } from "@/lib/telegram";
import { BottomNav } from "@/components/BottomNav";
import Home from "@/pages/home";
import Boosts from "@/pages/boosts";
import Friends from "@/pages/friends";
import NFTs from "@/pages/nfts";
import Profile from "@/pages/profile";
import DailyCombo from "@/pages/daily-combo";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/boosts" component={Boosts} />
        <Route path="/friends" component={Friends} />
        <Route path="/nfts" component={NFTs} />
        <Route path="/profile" component={Profile} />
        <Route path="/daily-combo" component={DailyCombo} />
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <TelegramProvider>
          <div className="dark min-h-screen bg-background text-foreground">
            <Toaster />
            <Router />
          </div>
        </TelegramProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
