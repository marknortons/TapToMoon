import { Progress } from "@/components/ui/progress";
import { Zap } from "lucide-react";

interface EnergyBarProps {
  current: number;
  max: number;
  className?: string;
}

export function EnergyBar({ current, max, className = "" }: EnergyBarProps) {
  const percentage = (current / max) * 100;

  return (
    <div className={`space-y-2 ${className}`} data-testid="energy-bar">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-accent fill-accent" data-testid="icon-energy" />
          <span className="text-sm font-semibold" data-testid="text-energy-label">
            Energy
          </span>
        </div>
        <span className="text-sm font-bold font-gaming" data-testid="text-energy-value">
          {current.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>
      <Progress 
        value={percentage} 
        className="h-3 bg-muted"
        data-testid="progress-energy"
      />
    </div>
  );
}
