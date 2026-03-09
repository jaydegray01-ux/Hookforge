"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NICHE_LABELS, NICHES } from "@/config/constants";
import type { Niche } from "@/types/database";
import { Zap, Check } from "lucide-react";

export default function OnboardingPage() {
  const { update } = useSession();
  const router = useRouter();
  const [selected, setSelected] = useState<Niche | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleContinue() {
    if (!selected) {
      toast.error("Please select a niche to continue.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: selected }),
      });

      if (!res.ok) {
        toast.error("Failed to save your selection. Please try again.");
        return;
      }

      // Refresh session so middleware doesn't redirect back to onboarding
      await update({ primary_niche: selected });
      router.push("/dashboard");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center">
              <Zap className="h-6 w-6 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold">What do you review?</h1>
          <p className="text-muted-foreground">
            Pick your primary niche so we can tailor your hooks. You can change
            this later in settings.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {NICHES.map((niche) => {
            const isSelected = selected === niche;
            return (
              <button
                key={niche}
                onClick={() => setSelected(niche as Niche)}
                className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium ${
                  isSelected
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border bg-white hover:border-primary/50 hover:bg-primary/5"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-white" />
                  </div>
                )}
                <span className="text-2xl">
                  {niche === "tech" ? "💻" : niche === "beauty" ? "💄" : niche === "home" ? "🏠" : niche === "fashion" ? "👗" : niche === "fitness" ? "💪" : "✨"}
                </span>
                {NICHE_LABELS[niche as Niche]}
              </button>
            );
          })}
        </div>

        <Button
          className="w-full"
          size="lg"
          onClick={handleContinue}
          disabled={!selected || saving}
        >
          {saving ? "Saving..." : "Continue to Dashboard →"}
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Free plan includes the tech niche. Upgrade to Pro for access to all niches.
        </p>
      </div>
    </div>
  );
}
