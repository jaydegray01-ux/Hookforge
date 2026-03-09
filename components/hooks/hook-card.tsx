"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Check } from "lucide-react";
import type { GeneratedHook } from "@/types/database";

interface HookCardProps {
  hook: GeneratedHook;
  index: number;
}

const HOOK_TYPE_COLORS: Record<string, string> = {
  pattern_interrupt: "bg-purple-100 text-purple-700",
  curiosity_gap: "bg-blue-100 text-blue-700",
  transformation: "bg-green-100 text-green-700",
  social_proof: "bg-yellow-100 text-yellow-700",
  fomo: "bg-red-100 text-red-700",
  benefit_lead: "bg-cyan-100 text-cyan-700",
};

export function HookCard({ hook, index }: HookCardProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(hook.hook);
    setCopied(true);
    toast.success("Hook copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  }

  const typeColor = HOOK_TYPE_COLORS[hook.type] ?? "bg-gray-100 text-gray-700";
  const typeLabel = hook.type.replace(/_/g, " ");

  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold mt-0.5">
            {index + 1}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm leading-relaxed font-medium">{hook.hook}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${typeColor}`}>
                {typeLabel}
              </span>
              <span className="text-xs text-muted-foreground">{hook.word_count}w</span>
              <span className="text-xs text-muted-foreground">{hook.platform}</span>
            </div>
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="shrink-0 h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={handleCopy}
            aria-label="Copy hook"
          >
            {copied ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
