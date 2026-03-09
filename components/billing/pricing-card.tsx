"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2 } from "lucide-react";

interface PricingCardProps {
  name: string;
  priceDisplay: string;
  priceSuffix?: string;
  description: string;
  features: string[];
  limitations?: string[];
  isCurrentPlan?: boolean;
  isMostPopular?: boolean;
  ctaLabel: string;
  ctaDisabled?: boolean;
  onCtaClick: () => void | Promise<void>;
}

export function PricingCard({
  name,
  priceDisplay,
  priceSuffix = "/month",
  description,
  features,
  limitations = [],
  isCurrentPlan = false,
  isMostPopular = false,
  ctaLabel,
  ctaDisabled = false,
  onCtaClick,
}: PricingCardProps) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    if (ctaDisabled || loading) return;
    setLoading(true);
    try {
      await onCtaClick();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card
      className={`relative flex flex-col ${
        isMostPopular
          ? "border-primary shadow-md shadow-primary/10"
          : ""
      }`}
    >
      {isMostPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <Badge className="px-3 text-xs">Most Popular</Badge>
        </div>
      )}

      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <CardTitle className="text-lg">{name}</CardTitle>
          {isCurrentPlan && (
            <Badge variant="secondary" className="text-xs">
              Current Plan
            </Badge>
          )}
        </div>
        <CardDescription>{description}</CardDescription>
        <div className="pt-2">
          <span className="text-3xl font-bold">{priceDisplay}</span>
          {priceDisplay !== "$0" && (
            <span className="text-sm text-muted-foreground">{priceSuffix}</span>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-2">
        {features.map((f) => (
          <div key={f} className="flex items-start gap-2">
            <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
            <span className="text-sm">{f}</span>
          </div>
        ))}
        {limitations.map((l) => (
          <div key={l} className="flex items-start gap-2 opacity-50">
            <span className="h-4 w-4 text-sm mt-0.5 shrink-0 flex items-center justify-center">
              ✕
            </span>
            <span className="text-sm">{l}</span>
          </div>
        ))}
      </CardContent>

      <CardFooter>
        <Button
          className="w-full"
          variant={isMostPopular ? "default" : "outline"}
          disabled={ctaDisabled || loading || isCurrentPlan}
          onClick={handleClick}
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isCurrentPlan ? "Current Plan" : ctaLabel}
        </Button>
      </CardFooter>
    </Card>
  );
}
