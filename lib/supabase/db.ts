import { createServerSupabaseClient } from "./server";
import type { DbUser, DbHook, GeneratedHook, Niche, Plan } from "@/types/database";

// ─── User helpers ─────────────────────────────────────────────────────────────

/**
 * Returns existing user by email, or creates one if missing.
 * Called on every sign-in so the DB stays in sync with NextAuth.
 */
export async function getOrCreateUser(params: {
  email: string;
  name?: string | null;
}): Promise<DbUser> {
  const db = createServerSupabaseClient();

  const { data: existing, error: selectError } = await db
    .from("users")
    .select("*")
    .eq("email", params.email)
    .single();

  if (existing) return existing as DbUser;

  // Not found — create new row
  if (selectError && selectError.code !== "PGRST116") {
    throw new Error(`getOrCreateUser select failed: ${selectError.message}`);
  }

  const { data: created, error: insertError } = await db
    .from("users")
    .insert({
      email: params.email,
      name: params.name ?? null,
    })
    .select("*")
    .single();

  if (insertError || !created) {
    throw new Error(`getOrCreateUser insert failed: ${insertError?.message}`);
  }

  return created as DbUser;
}

/**
 * Fetch a user row by email.
 */
export async function getUserByEmail(email: string): Promise<DbUser | null> {
  const db = createServerSupabaseClient();
  const { data, error } = await db
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (error && error.code !== "PGRST116") {
    throw new Error(`getUserByEmail failed: ${error.message}`);
  }
  return (data as DbUser) ?? null;
}

/**
 * Fetch a user row by id.
 */
export async function getUserById(id: string): Promise<DbUser | null> {
  const db = createServerSupabaseClient();
  const { data, error } = await db
    .from("users")
    .select("*")
    .eq("id", id)
    .single();

  if (error && error.code !== "PGRST116") {
    throw new Error(`getUserById failed: ${error.message}`);
  }
  return (data as DbUser) ?? null;
}

/**
 * Returns the user's current plan.
 */
export async function getUserPlan(userId: string): Promise<Plan> {
  const user = await getUserById(userId);
  return user?.plan ?? "free";
}

// ─── Onboarding ───────────────────────────────────────────────────────────────

export async function setUserNiche(
  userId: string,
  niche: Niche
): Promise<void> {
  const db = createServerSupabaseClient();
  const { error } = await db
    .from("users")
    .update({ primary_niche: niche })
    .eq("id", userId);

  if (error) throw new Error(`setUserNiche failed: ${error.message}`);
}

// ─── Stripe ───────────────────────────────────────────────────────────────────

export async function setStripeCustomerId(
  userId: string,
  stripeCustomerId: string
): Promise<void> {
  const db = createServerSupabaseClient();
  const { error } = await db
    .from("users")
    .update({ stripe_customer_id: stripeCustomerId })
    .eq("id", userId);

  if (error)
    throw new Error(`setStripeCustomerId failed: ${error.message}`);
}

export async function getUserByStripeCustomerId(
  stripeCustomerId: string
): Promise<DbUser | null> {
  const db = createServerSupabaseClient();
  const { data, error } = await db
    .from("users")
    .select("*")
    .eq("stripe_customer_id", stripeCustomerId)
    .single();

  if (error && error.code !== "PGRST116") {
    throw new Error(
      `getUserByStripeCustomerId failed: ${error.message}`
    );
  }
  return (data as DbUser) ?? null;
}

/**
 * Update plan and add-on state — called from the Stripe webhook.
 */
export async function syncUserPlan(
  userId: string,
  plan: Plan,
  addonAdCreative: boolean
): Promise<void> {
  const db = createServerSupabaseClient();
  const { error } = await db
    .from("users")
    .update({ plan, addon_ad_creative: addonAdCreative })
    .eq("id", userId);

  if (error) throw new Error(`syncUserPlan failed: ${error.message}`);
}

// ─── Usage ────────────────────────────────────────────────────────────────────

/**
 * If the user's last_reset_date is before the current calendar month,
 * reset monthly_hook_usage to 0 and update last_reset_date.
 * Returns the user row after potential reset.
 */
export async function resetMonthlyUsageIfNeeded(
  userId: string
): Promise<DbUser> {
  const db = createServerSupabaseClient();

  const { data: user, error } = await db
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !user) {
    throw new Error(`resetMonthlyUsageIfNeeded: user not found (${userId})`);
  }

  const today = new Date();
  const lastReset = new Date(user.last_reset_date as string);
  const needsReset =
    today.getFullYear() > lastReset.getFullYear() ||
    today.getMonth() > lastReset.getMonth();

  if (!needsReset) return user as DbUser;

  const { data: updated, error: updateError } = await db
    .from("users")
    .update({
      monthly_hook_usage: 0,
      last_reset_date: today.toISOString().split("T")[0],
    })
    .eq("id", userId)
    .select("*")
    .single();

  if (updateError || !updated) {
    throw new Error(
      `resetMonthlyUsageIfNeeded update failed: ${updateError?.message}`
    );
  }

  return updated as DbUser;
}

/**
 * Increments monthly_hook_usage and logs to usage_logs.
 */
export async function addUsage(
  userId: string,
  creditsUsed: number,
  actionType: "hook_generation" | "ad_generation" | "ad_preview" | "export" = "hook_generation"
): Promise<void> {
  const db = createServerSupabaseClient();

  // Fetch current usage
  const { data: user, error: fetchError } = await db
    .from("users")
    .select("monthly_hook_usage")
    .eq("id", userId)
    .single();

  if (fetchError || !user) {
    throw new Error(`addUsage: cannot fetch user ${userId}`);
  }

  const newUsage = (user.monthly_hook_usage as number) + creditsUsed;

  const { error: updateError } = await db
    .from("users")
    .update({ monthly_hook_usage: newUsage })
    .eq("id", userId);

  if (updateError) {
    throw new Error(`addUsage update failed: ${updateError.message}`);
  }

  // Log to usage_logs
  const { error: logError } = await db.from("usage_logs").insert({
    user_id: userId,
    action_type: actionType,
    credits_used: creditsUsed,
  });

  if (logError) {
    // Non-fatal — log but don't throw
    console.error("addUsage: failed to write usage_log", logError.message);
  }
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

/**
 * Persists a completed hook generation to the hooks table.
 */
export async function saveHooks(params: {
  userId: string;
  productName: string;
  productUrl?: string | null;
  niche: string;
  platform: string;
  tone: string;
  hooks: GeneratedHook[];
}): Promise<DbHook> {
  const db = createServerSupabaseClient();

  const { data, error } = await db
    .from("hooks")
    .insert({
      user_id: params.userId,
      product_name: params.productName,
      product_url: params.productUrl ?? null,
      niche: params.niche,
      platform: params.platform,
      tone: params.tone,
      generated_hooks: params.hooks,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(`saveHooks failed: ${error?.message}`);
  }

  return data as DbHook;
}

/**
 * Returns paginated hook history for a user, newest first.
 */
export async function getHookHistory(
  userId: string,
  limit = 20,
  offset = 0
): Promise<DbHook[]> {
  const db = createServerSupabaseClient();

  const { data, error } = await db
    .from("hooks")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw new Error(`getHookHistory failed: ${error.message}`);
  return (data ?? []) as DbHook[];
}

// ─── Bulk monthly reset (for cron job) ───────────────────────────────────────

/**
 * Resets monthly_hook_usage for all users whose last_reset_date
 * is in a prior month. Called from the cron route.
 */
export async function resetAllMonthlyUsage(): Promise<number> {
  const db = createServerSupabaseClient();

  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .split("T")[0];

  const { data, error } = await db
    .from("users")
    .update({
      monthly_hook_usage: 0,
      last_reset_date: today.toISOString().split("T")[0],
    })
    .lt("last_reset_date", firstOfMonth)
    .select("id");

  if (error) throw new Error(`resetAllMonthlyUsage failed: ${error.message}`);
  return data?.length ?? 0;
}
