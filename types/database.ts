// ─── Enum-like union types ────────────────────────────────────────────────────

export type Plan = "free" | "pro" | "pro_ads"; // pro_ads kept for backward compat
export type Niche = "tech" | "beauty" | "home" | "fashion" | "fitness" | "other";
export type Platform = "TikTok" | "Instagram" | "YouTube" | "Blog";
export type Tone = "Casual" | "Professional" | "Enthusiastic" | "Educational";
export type ActionType = "hook_generation" | "ad_generation" | "ad_preview" | "export";

// ─── Row types ────────────────────────────────────────────────────────────────

export interface DbUser {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
  plan: Plan;
  stripe_customer_id: string | null;
  addon_ad_creative: boolean;
  monthly_hook_usage: number;
  last_reset_date: string;
  primary_niche: Niche | null;
}

export interface GeneratedHook {
  hook: string;
  type: string;
  platform: Platform;
  word_count: number;
}

export interface DbHook {
  id: string;
  user_id: string;
  product_name: string;
  product_url: string | null;
  niche: Niche;
  platform: Platform;
  tone: Tone;
  generated_hooks: GeneratedHook[];
  created_at: string;
}

export interface DbAdCreative {
  id: string;
  user_id: string;
  hook_id: string;
  product_name: string;
  affiliate_link: string | null;
  ad_variations: AdVariation[];
  created_at: string;
}

export interface AdVariation {
  headline: string;
  body: string;
  cta: string;
}

export interface DbUsageLog {
  id: string;
  user_id: string;
  action_type: ActionType;
  credits_used: number;
  created_at: string;
}
