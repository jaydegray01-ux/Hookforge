"use client";

import { useSession } from "next-auth/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PricingCard } from "@/components/billing/pricing-card";
import { PRICING } from "@/config/constants";
import { getUserCapabilities } from "@/lib/capabilities";
import {
  Zap,
  ExternalLink,
  FileText,
  Layers,
  Loader2,
} from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [portalLoading, setPortalLoading] = useState(false);

  if (!session?.user) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const { user } = session;
  const caps = getUserCapabilities(user.plan, user.addon_ad_creative, user.monthly_hook_usage);

  async function handleCheckout(type: "pro" | "addon") {
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      toast.error(data.error ?? "Could not start checkout.");
      return;
    }
    window.location.href = data.url;
  }

  async function handlePortal() {
    setPortalLoading(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        toast.error(data.error ?? "Could not open billing portal.");
        return;
      }
      window.location.href = data.url;
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setPortalLoading(false);
    }
  }

  const isPro = caps.planLabel !== "Free";
  const hasAddon = user.addon_ad_creative;

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Current plan */}
      <Card>
        <CardHeader>
          <CardTitle>Your Plan</CardTitle>
          <CardDescription>
            Manage your subscription and billing details.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{caps.planLabel}</span>
                  <Badge variant={isPro ? "default" : "secondary"} className="text-xs">
                    {isPro ? "Active" : "Free"}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {caps.planLabel === "Free"
                    ? "25 hooks/month · Tech niche only"
                    : caps.planLabel === "Pro"
                    ? "Unlimited hooks · All niches · PDF export"
                    : "Unlimited hooks · Ad creative generation"}
                </p>
              </div>
            </div>

            {isPro && (
              <Button
                variant="outline"
                size="sm"
                onClick={handlePortal}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <ExternalLink className="mr-2 h-4 w-4" />
                )}
                Manage Billing
              </Button>
            )}
          </div>

          {/* Ad Creator add-on status */}
          <Separator />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Ad Creator Add-on</p>
              <p className="text-sm text-muted-foreground">
                {hasAddon
                  ? "Active — full ad creative generation enabled"
                  : isPro
                  ? "Not active — add for +$10/month"
                  : "Requires Pro subscription"}
              </p>
            </div>
            <Badge variant={hasAddon ? "success" : "secondary"} className="text-xs">
              {hasAddon ? "Active" : "Inactive"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Upgrade options */}
      {!isPro && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Upgrade Your Plan</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <PricingCard
              name={PRICING.pro.name}
              priceDisplay="$15"
              description={PRICING.pro.description}
              features={[...PRICING.pro.features]}
              limitations={[...PRICING.pro.limitations]}
              isCurrentPlan={isPro && !hasAddon}
              isMostPopular
              ctaLabel="Upgrade to Pro"
              onCtaClick={() => handleCheckout("pro")}
            />
            <PricingCard
              name={PRICING.pro_ads.name}
              priceDisplay="$25"
              description={PRICING.pro_ads.description}
              features={[...PRICING.pro_ads.features]}
              ctaLabel="Get Pro + Ad Creator"
              onCtaClick={() => handleCheckout("addon")}
            />
          </div>
        </div>
      )}

      {/* Add-on upsell for Pro users without addon */}
      {isPro && !hasAddon && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base">Add Ad Creative Generation</CardTitle>
            <CardDescription>
              Unlock full ad creative generation for +$10/month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => handleCheckout("addon")}>
              <Zap className="mr-2 h-4 w-4" />
              Add Ad Creator — +$10/month
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pro feature showcase */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Pro Features</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <Card className={caps.pdfExport ? "" : "opacity-60"}>
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                {caps.pdfExport ? (
                  <Badge variant="success" className="text-xs">Active</Badge>
                ) : (
                  <Badge variant="secondary" className="text-xs">Pro</Badge>
                )}
              </div>
              <p className="text-sm font-medium">PDF Export</p>
              <p className="text-xs text-muted-foreground">
                {caps.pdfExport
                  ? "Export hooks as branded PDFs."
                  : "Upgrade to Pro to export PDFs."}
              </p>
            </CardContent>
          </Card>

          <Card className="opacity-60">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
              </div>
              <p className="text-sm font-medium">Canva Export</p>
              <p className="text-xs text-muted-foreground">
                Export hooks directly into Canva templates.
              </p>
            </CardContent>
          </Card>

          <Card className="opacity-60">
            <CardContent className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="h-8 w-8 rounded-lg bg-secondary flex items-center justify-center">
                  <Layers className="h-4 w-4" />
                </div>
                <Badge variant="secondary" className="text-xs">Coming Soon</Badge>
              </div>
              <p className="text-sm font-medium">Bulk Generation</p>
              <p className="text-xs text-muted-foreground">
                Generate hooks for entire product catalogues.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Account info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Email</span>
            <span>{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Hooks this month</span>
            <span>{user.monthly_hook_usage}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
