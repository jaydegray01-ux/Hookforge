"use client";

import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { FREE_MONTHLY_HOOK_LIMIT } from "@/config/constants";
import type { UserCapabilities } from "@/lib/capabilities";

interface UsageBarProps {
  caps: UserCapabilities;
  monthlyUsage: number;
}

export function UsageBar({ caps, monthlyUsage }: UsageBarProps) {
  if (caps.isUnlimited) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Badge variant="default" className="text-xs">
          {caps.planLabel}
        </Badge>
        <span>Unlimited hooks</span>
      </div>
    );
  }

  const limit = FREE_MONTHLY_HOOK_LIMIT;
  const remaining = Math.max(0, limit - monthlyUsage);
  const pct = Math.min(100, (monthlyUsage / limit) * 100);
  const isLow = remaining <= 10;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-xs">
            {caps.planLabel}
          </Badge>
          <span className="text-muted-foreground">
            {monthlyUsage} / {limit} hooks this month
          </span>
        </div>
        <span
          className={
            isLow ? "text-amber-600 font-medium" : "text-muted-foreground"
          }
        >
          {remaining} left
        </span>
      </div>
      <Progress
        value={pct}
        className={`h-2 ${isLow ? "[&>div]:bg-amber-500" : ""}`}
      />
    </div>
  );
}
