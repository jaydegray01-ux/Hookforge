import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateHooksSchema } from "@/lib/validations/hooks";
import { generateHooks } from "@/lib/openai";
import {
  resetMonthlyUsageIfNeeded,
  saveHooks,
  addUsage,
} from "@/lib/supabase/db";
import { getUserCapabilities, getRemainingHooks } from "@/lib/capabilities";
import type { Niche, Platform, Tone } from "@/types/database";

export async function POST(req: NextRequest) {
  // Auth check
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Parse + validate body
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = generateHooksSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const { productName, productUrl, niche, platform, tone, quantity } =
    parsed.data;

  const userId = session.user.id;

  // Reset usage if needed (resilient — won't block on cron)
  const user = await resetMonthlyUsageIfNeeded(userId);
  const caps = getUserCapabilities(
    user.plan,
    user.addon_ad_creative,
    user.monthly_hook_usage
  );

  // Niche access check
  if (!caps.allowedNiches.includes(niche)) {
    return NextResponse.json(
      {
        error: "niche_not_allowed",
        message: `The "${niche}" niche requires a Pro plan. Upgrade to access all niches.`,
      },
      { status: 403 }
    );
  }

  // Quantity check against plan limits
  if (!caps.allowedQuantities.includes(quantity)) {
    return NextResponse.json(
      {
        error: "quantity_not_allowed",
        message: `Quantity ${quantity} is not allowed on your plan. Allowed: ${caps.allowedQuantities.join(", ")}.`,
      },
      { status: 403 }
    );
  }

  // Monthly usage check for free plan
  if (!caps.isUnlimited) {
    const remaining = getRemainingHooks(
      user.plan,
      user.addon_ad_creative,
      user.monthly_hook_usage
    );
    if (remaining === 0) {
      return NextResponse.json(
        {
          error: "usage_limit_reached",
          message:
            "You've used all 25 hooks this month. Upgrade to Pro for unlimited hooks.",
        },
        { status: 403 }
      );
    }
    if (quantity > remaining) {
      return NextResponse.json(
        {
          error: "insufficient_remaining",
          message: `You only have ${remaining} hook${remaining !== 1 ? "s" : ""} left this month. Select a smaller quantity or upgrade to Pro.`,
          remaining,
        },
        { status: 403 }
      );
    }
  }

  // Generate hooks via OpenAI
  let hooks;
  try {
    hooks = await generateHooks({
      productName,
      productUrl,
      niche,
      platform,
      tone,
      quantity,
    });
  } catch (err) {
    console.error("OpenAI generation error:", err);
    return NextResponse.json(
      {
        error: "generation_failed",
        message:
          "Hook generation failed. Please try again in a moment.",
      },
      { status: 500 }
    );
  }

  // Persist to DB
  let savedHookSet;
  try {
    savedHookSet = await saveHooks({
      userId,
      productName,
      productUrl,
      niche: niche as Niche,
      platform: platform as Platform,
      tone: tone as Tone,
      hooks,
    });
  } catch (err) {
    console.error("saveHooks error:", err);
    // Don't fail the response — hooks were generated, just couldn't save
  }

  // Log usage
  try {
    await addUsage(userId, hooks.length, "hook_generation");
  } catch (err) {
    console.error("addUsage error:", err);
  }

  return NextResponse.json({
    hooks,
    hookSetId: savedHookSet?.id ?? null,
    generated: hooks.length,
  });
}
