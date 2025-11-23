import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  iconColor?: string;
  testId?: string;
}

export function StatCard({ icon: Icon, label, value, iconColor = "text-primary", testId }: StatCardProps) {
  return (
    <Card className="p-4" data-testid={testId}>
      <div className="flex items-center gap-3">
        <div className={`${iconColor}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-lg font-bold font-gaming truncate" data-testid={`${testId}-value`}>
            {value}
          </p>
        </div>
      </div>
    </Card>
  );
}
