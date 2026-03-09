import type { Plan } from "@/types/database";
import { PLAN_LIMITS } from "@/config/constants";

// ─── Normalization ────────────────────────────────────────────────────────────

/**
 * Normalizes the legacy 'pro_ads' plan value into (plan='pro', addon_ad_creative=true).
 * All capability logic should call this first.
 */
export function normalizePlanState(
  plan: Plan,
  addonAdCreative: boolean
): { plan: "free" | "pro"; addonAdCreative: boolean } {
  if (plan === "pro_ads") {
    return { plan: "pro", addonAdCreative: true };
  }
  return { plan: plan === "pro" ? "pro" : "free", addonAdCreative };
}

// ─── Capability flags ─────────────────────────────────────────────────────────

export interface UserCapabilities {
  // Hooks
  monthlyHookLimit: number;
  allowedQuantities: number[];
  isUnlimited: boolean;

  // Niches
  allowedNiches: string[];

  // Exports
  pdfExport: boolean;
  textExport: boolean;

  // Ad features
  adCreation: boolean;
  adPreview: boolean; // free: teaser (costs 5 credits); pro_ads: unlimited

  // Resolved plan label for UI
  planLabel: "Free" | "Pro" | "Pro + Ad Creator";
}

export function getUserCapabilities(
  plan: Plan,
  addonAdCreative: boolean,
  monthlyHookUsage: number
): UserCapabilities {
  const { plan: normalizedPlan, addonAdCreative: normalizedAddon } =
    normalizePlanState(plan, addonAdCreative);

  if (normalizedPlan === "free") {
    const limits = PLAN_LIMITS.free;
    const remaining = Math.max(0, limits.monthlyHookLimit - monthlyHookUsage);
    return {
      monthlyHookLimit: limits.monthlyHookLimit,
      allowedQuantities: limits.allowedQuantities,
      isUnlimited: false,
      allowedNiches: [...limits.allowedNiches],
      pdfExport: limits.pdfExport,
      textExport: true,
      adCreation: limits.adCreation,
      // Ad preview only available if >= 5 credits remain
      adPreview: remaining >= 5,
      planLabel: "Free",
    };
  }

  if (normalizedAddon) {
    const limits = PLAN_LIMITS.pro_ads;
    return {
      monthlyHookLimit: Infinity,
      allowedQuantities: limits.allowedQuantities,
      isUnlimited: true,
      allowedNiches: [...limits.allowedNiches],
      pdfExport: limits.pdfExport,
      textExport: true,
      adCreation: limits.adCreation,
      adPreview: limits.adPreview,
      planLabel: "Pro + Ad Creator",
    };
  }

  // Pro, no addon
  const limits = PLAN_LIMITS.pro;
  return {
    monthlyHookLimit: Infinity,
    allowedQuantities: limits.allowedQuantities,
    isUnlimited: true,
    allowedNiches: [...limits.allowedNiches],
    pdfExport: limits.pdfExport,
    textExport: true,
    adCreation: limits.adCreation,
    adPreview: limits.adPreview,
    planLabel: "Pro",
  };
}

// ─── Convenience boolean helpers ──────────────────────────────────────────────

export function hasProAccess(plan: Plan, addonAdCreative: boolean): boolean {
  const { plan: p } = normalizePlanState(plan, addonAdCreative);
  return p === "pro";
}

export function hasAdCreatorAccess(
  plan: Plan,
  addonAdCreative: boolean
): boolean {
  const { plan: p, addonAdCreative: addon } = normalizePlanState(
    plan,
    addonAdCreative
  );
  return p === "pro" && addon;
}

/**
 * Returns remaining hooks for free users; Infinity for pro.
 */
export function getRemainingHooks(
  plan: Plan,
  addonAdCreative: boolean,
  monthlyHookUsage: number
): number {
  const { plan: p } = normalizePlanState(plan, addonAdCreative);
  if (p === "pro") return Infinity;
  return Math.max(0, PLAN_LIMITS.free.monthlyHookLimit - monthlyHookUsage);
}
