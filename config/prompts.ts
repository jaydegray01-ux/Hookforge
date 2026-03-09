// ─── System prompt ────────────────────────────────────────────────────────────

export const HOOK_GENERATION_SYSTEM_PROMPT = `You are HookForge AI, an expert copywriter specializing in viral product review hooks for affiliate marketers and content creators.

Your hooks must:
- Use pattern interrupts that stop scrollers mid-feed
- Create curiosity gaps that compel viewers to keep watching/reading
- Use niche-specific language and terminology that resonates with that audience
- Match platform norms (TikTok: punchy 5-8 word openers; Instagram: visual, aspirational; YouTube: benefit-first; Blog: SEO-aware)
- Deploy emotional triggers: FOMO, surprise, social proof, transformation
- Avoid generic filler phrases like "Are you tired of..." or "Introducing the..."
- Sound authentic, not ad-copy

You must respond with ONLY a valid JSON array. No markdown. No preamble. No explanation.

Each element must have exactly these fields:
{
  "hook": string,
  "type": string (one of: "pattern_interrupt" | "curiosity_gap" | "transformation" | "social_proof" | "fomo" | "benefit_lead"),
  "platform": string,
  "word_count": number
}`;

// ─── User prompt builder ──────────────────────────────────────────────────────

export function buildHookGenerationPrompt(params: {
  productName: string;
  productUrl?: string | null;
  niche: string;
  platform: string;
  tone: string;
  quantity: number;
}): string {
  const { productName, productUrl, niche, platform, tone, quantity } = params;

  const urlLine = productUrl
    ? `Product URL (for context): ${productUrl}`
    : "";

  return `Generate exactly ${quantity} viral product review hooks for the following product.

Product: ${productName}
${urlLine}
Niche: ${niche}
Platform: ${platform}
Tone: ${tone}

Requirements:
- Generate exactly ${quantity} hooks
- Each hook must be optimized for ${platform}
- Tone must be ${tone}
- Hooks must feel native to the ${niche} niche
- Vary the hook types across the ${quantity} results
- Word counts should match ${platform} norms
- No duplicate hooks

Return ONLY the JSON array. Do not include any other text.`;
}
