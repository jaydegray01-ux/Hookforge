"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown, ChevronUp, Copy } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { capitalize } from "@/lib/utils";
import type { DbHook, GeneratedHook } from "@/types/database";

interface HistoryGroupProps {
  hookSet: DbHook;
}

export function HistoryGroup({ hookSet }: HistoryGroupProps) {
  const [open, setOpen] = useState(false);

  async function copyHook(hook: GeneratedHook) {
    await navigator.clipboard.writeText(hook.hook);
    toast.success("Hook copied!");
  }

  async function copyAll() {
    const text = (hookSet.generated_hooks as GeneratedHook[])
      .map((h, i) => `${i + 1}. ${h.hook}`)
      .join("\n\n");
    await navigator.clipboard.writeText(text);
    toast.success("All hooks copied!");
  }

  const count = (hookSet.generated_hooks as GeneratedHook[]).length;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CardHeader className="pb-0">
          <CollapsibleTrigger asChild>
            <button className="flex w-full items-start justify-between text-left py-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm">
                    {hookSet.product_name}
                  </span>
                  <Badge variant="secondary" className="text-xs capitalize">
                    {hookSet.niche}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {hookSet.platform}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {capitalize(hookSet.tone)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {count} hooks · {formatDateTime(hookSet.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 text-xs"
                  onClick={(e) => {
                    e.stopPropagation();
                    void copyAll();
                  }}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  Copy All
                </Button>
                {open ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </div>
            </button>
          </CollapsibleTrigger>
        </CardHeader>

        <CollapsibleContent>
          <CardContent className="pt-3 space-y-2">
            {(hookSet.generated_hooks as GeneratedHook[]).map((hook, i) => (
              <div
                key={i}
                className="group flex items-start gap-3 p-3 rounded-md bg-muted/50 hover:bg-muted transition-colors"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold mt-0.5">
                  {i + 1}
                </span>
                <p className="flex-1 text-sm leading-relaxed">{hook.hook}</p>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  onClick={() => copyHook(hook)}
                >
                  <Copy className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
