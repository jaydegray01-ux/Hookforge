import type { Niche, Platform, Tone } from "@/types/database";

// ─── Niches ──────────────────────────────────────────────────────────────────

export const NICHES: Niche[] = [
  "tech",
  "beauty",
  "home",
  "fashion",
  "fitness",
  "other",
];

export const NICHE_LABELS: Record<Niche, string> = {
  tech: "Tech & Gadgets",
  beauty: "Beauty & Skincare",
  home: "Home & Living",
  fashion: "Fashion & Style",
  fitness: "Fitness & Health",
  other: "Other",
};

// ─── Platforms ────────────────────────────────────────────────────────────────

export const PLATFORMS: Platform[] = [
  "TikTok",
  "Instagram",
  "YouTube",
  "Blog",
];

// ─── Tones ────────────────────────────────────────────────────────────────────

export const TONES: Tone[] = [
  "Casual",
  "Professional",
  "Enthusiastic",
  "Educational",
];

// ─── Pricing ──────────────────────────────────────────────────────────────────

export const PRICING = {
  free: {
    name: "Free",
    price: 0,
    priceDisplay: "$0",
    description: "Perfect for getting started",
    features: [
      "25 hooks/month",
      "Tech niche only",
      "Batches of 5 or 10",
      "Text export",
      "1 ad preview (costs 5 credits)",
    ],
    limitations: ["No PDF export", "No Canva export", "1 niche only"],
  },
  pro: {
    name: "Pro",
    price: 15,
    priceDisplay: "$15",
    description: "For serious affiliate marketers",
    features: [
      "Unlimited hooks",
      "All 6 niches",
      "Batches of 10, 25, or 50",
      "Hook history",
      "Text & PDF export",
      "Bulk generation (coming soon)",
    ],
    limitations: ["No ad creative generation"],
  },
  pro_ads: {
    name: "Pro + Ad Creator",
    price: 25,
    priceDisplay: "$25",
    description: "Pro with ad creative generation",
    features: [
      "Everything in Pro",
      "Ad creative generation",
      "Unlimited ad previews",
      "Future ad generator access",
    ],
    limitations: [],
  },
} as const;

// ─── Plan limits ─────────────────────────────────────────────────────────────

export const PLAN_LIMITS = {
  free: {
    monthlyHookLimit: 25,
    allowedQuantities: [5, 10] as number[],
    allowedNiches: ["tech"] as Niche[],
    pdfExport: false,
    adCreation: false,
    adPreview: true, // costs 5 credits, only if remaining >= 5
  },
  pro: {
    monthlyHookLimit: Infinity,
    allowedQuantities: [10, 25, 50] as number[],
    allowedNiches: NICHES,
    pdfExport: true,
    adCreation: false,
    adPreview: false,
  },
  pro_ads: {
    monthlyHookLimit: Infinity,
    allowedQuantities: [10, 25, 50] as number[],
    allowedNiches: NICHES,
    pdfExport: true,
    adCreation: true,
    adPreview: true,
  },
} as const;

// ─── Usage ────────────────────────────────────────────────────────────────────

export const AD_PREVIEW_CREDIT_COST = 5;
export const FREE_MONTHLY_HOOK_LIMIT = 25;
