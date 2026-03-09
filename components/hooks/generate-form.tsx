"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles, Lock } from "lucide-react";
import { NICHE_LABELS, PLATFORMS, TONES } from "@/config/constants";
import { getUserCapabilities } from "@/lib/capabilities";
import type { GeneratedHook } from "@/types/database";
import Link from "next/link";

interface GenerateFormProps {
  onResults: (hooks: GeneratedHook[], hookSetId: string) => void;
  onMetaChange?: (meta: {
    productName: string;
    niche: string;
    platform: string;
    tone: string;
  }) => void;
}

export function GenerateForm({ onResults, onMetaChange }: GenerateFormProps) {
  const { data: session, update } = useSession();
  const [loading, setLoading] = useState(false);

  const [productName, setProductName] = useState("");
  const [productUrl, setProductUrl] = useState("");
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("");
  const [tone, setTone] = useState("");
  const [quantity, setQuantity] = useState<number>(10);

  // Notify parent of meta field changes
  function updateMeta(updates: Partial<{ productName: string; niche: string; platform: string; tone: string }>) {
    if (onMetaChange) {
      onMetaChange({
        productName,
        niche,
        platform,
        tone,
        ...updates,
      });
    }
  }

  if (!session?.user) return null;

  const { user } = session;
  const caps = getUserCapabilities(
    user.plan,
    user.addon_ad_creative,
    user.monthly_hook_usage
  );

  const remaining = caps.isUnlimited
    ? Infinity
    : Math.max(0, caps.monthlyHookLimit - user.monthly_hook_usage);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!productName.trim()) {
      toast.error("Product name is required.");
      return;
    }
    if (!niche) {
      toast.error("Please select a niche.");
      return;
    }
    if (!platform) {
      toast.error("Please select a platform.");
      return;
    }
    if (!tone) {
      toast.error("Please select a tone.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/hooks/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: productName.trim(),
          productUrl: productUrl.trim() || null,
          niche,
          platform,
          tone,
          quantity,
        }),
      });

      const data = (await res.json()) as {
        hooks?: GeneratedHook[];
        hookSetId?: string;
        error?: string;
        message?: string;
      };

      if (!res.ok) {
        if (data.error === "usage_limit_reached") {
          toast.error("Monthly limit reached. Upgrade to Pro for unlimited hooks.");
        } else if (data.error === "niche_not_allowed") {
          toast.error(data.message ?? "That niche requires a Pro plan.");
        } else {
          toast.error(data.message ?? "Generation failed. Please try again.");
        }
        return;
      }

      if (!data.hooks || !data.hookSetId) {
        toast.error("Unexpected response from server.");
        return;
      }

      onResults(data.hooks, data.hookSetId);
      // Refresh session so usage count updates in the UI
      await update();
      toast.success(`Generated ${data.hooks.length} hooks!`);
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Generate Hooks
        </CardTitle>
        <CardDescription>
          Fill in your product details and we&apos;ll craft viral hooks tailored
          to your niche and platform.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Product Name */}
          <div className="space-y-1.5">
            <Label htmlFor="productName">Product Name *</Label>
            <Input
              id="productName"
              placeholder="e.g. Sony WH-1000XM5 Headphones"
              value={productName}
              onChange={(e) => { setProductName(e.target.value); updateMeta({ productName: e.target.value }); }}
              disabled={loading}
              maxLength={100}
            />
          </div>

          {/* Product URL */}
          <div className="space-y-1.5">
            <Label htmlFor="productUrl">
              Product URL{" "}
              <span className="text-muted-foreground text-xs">(optional)</span>
            </Label>
            <Input
              id="productUrl"
              type="url"
              placeholder="https://amazon.com/..."
              value={productUrl}
              onChange={(e) => setProductUrl(e.target.value)}
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Niche */}
            <div className="space-y-1.5">
              <Label>Niche *</Label>
              <Select value={niche} onValueChange={(v) => { setNiche(v); updateMeta({ niche: v }); }} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select niche" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(NICHE_LABELS).map(([value, label]) => {
                    const locked = !caps.allowedNiches.includes(value as never);
                    return (
                      <SelectItem
                        key={value}
                        value={value}
                        disabled={locked}
                        className="flex items-center justify-between"
                      >
                        <span className="flex items-center gap-2">
                          {locked && <Lock className="h-3 w-3 text-muted-foreground" />}
                          {label}
                          {locked && (
                            <span className="text-xs text-muted-foreground ml-1">
                              Pro
                            </span>
                          )}
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              {!caps.isUnlimited && (
                <p className="text-xs text-muted-foreground">
                  Free plan: tech niche only.{" "}
                  <Link href="/settings" className="text-primary hover:underline">
                    Upgrade
                  </Link>{" "}
                  for all niches.
                </p>
              )}
            </div>

            {/* Platform */}
            <div className="space-y-1.5">
              <Label>Platform *</Label>
              <Select value={platform} onValueChange={(v) => { setPlatform(v); updateMeta({ platform: v }); }} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  {PLATFORMS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tone */}
            <div className="space-y-1.5">
              <Label>Tone *</Label>
              <Select value={tone} onValueChange={(v) => { setTone(v); updateMeta({ tone: v }); }} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder="Select tone" />
                </SelectTrigger>
                <SelectContent>
                  {TONES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Quantity */}
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Select
                value={String(quantity)}
                onValueChange={(v) => setQuantity(Number(v))}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {caps.allowedQuantities.map((q) => (
                    <SelectItem key={q} value={String(q)}>
                      {q} hooks
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Usage warning for free users */}
          {!caps.isUnlimited && remaining < quantity && remaining > 0 && (
            <div className="rounded-md bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
              You only have {remaining} hook{remaining !== 1 ? "s" : ""} left
              this month. Select a smaller quantity or{" "}
              <Link href="/settings" className="font-medium underline">
                upgrade to Pro
              </Link>
              .
            </div>
          )}

          {!caps.isUnlimited && remaining === 0 && (
            <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-800">
              You&apos;ve used all 25 hooks this month.{" "}
              <Link href="/settings" className="font-medium underline">
                Upgrade to Pro
              </Link>{" "}
              for unlimited hooks.
            </div>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={loading || (!caps.isUnlimited && remaining === 0)}
          >
            {loading ? (
              <>
                <span className="animate-spin mr-2">⟳</span>
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate {quantity} Hooks
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
