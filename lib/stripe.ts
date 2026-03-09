import Stripe from "stripe";

// Lazily initialized Stripe instance
let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error("Missing STRIPE_SECRET_KEY environment variable.");
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2026-02-25.clover",
    });
  }
  return _stripe;
}

// ─── Checkout helpers ─────────────────────────────────────────────────────────

/**
 * Creates a Stripe Checkout session for upgrading to Pro.
 */
export async function createProCheckoutSession(params: {
  userId: string;
  userEmail: string;
  stripeCustomerId?: string | null;
  returnUrl: string;
}): Promise<string> {
  const stripe = getStripe();
  const priceId = process.env.STRIPE_PRO_PRICE_ID;

  if (!priceId) throw new Error("Missing STRIPE_PRO_PRICE_ID env var.");

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${params.returnUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${params.returnUrl}/settings`,
    metadata: { userId: params.userId },
    subscription_data: { metadata: { userId: params.userId } },
  };

  if (params.stripeCustomerId) {
    sessionParams.customer = params.stripeCustomerId;
  } else {
    sessionParams.customer_email = params.userEmail;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);

  if (!session.url) throw new Error("Stripe returned no checkout URL.");
  return session.url;
}

/**
 * Creates a Stripe Checkout session for the Ad Creator add-on.
 * If the user has no Pro subscription, bundles both items.
 */
export async function createAddonCheckoutSession(params: {
  userId: string;
  userEmail: string;
  stripeCustomerId?: string | null;
  hasPro: boolean;
  returnUrl: string;
}): Promise<string> {
  const stripe = getStripe();
  const proPriceId = process.env.STRIPE_PRO_PRICE_ID;
  const addonPriceId = process.env.STRIPE_AD_CREATOR_ADDON_PRICE_ID;

  if (!proPriceId) throw new Error("Missing STRIPE_PRO_PRICE_ID env var.");
  if (!addonPriceId)
    throw new Error("Missing STRIPE_AD_CREATOR_ADDON_PRICE_ID env var.");

  // If not on Pro yet, bundle Pro + add-on in one checkout
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] =
    params.hasPro
      ? [{ price: addonPriceId, quantity: 1 }]
      : [
          { price: proPriceId, quantity: 1 },
          { price: addonPriceId, quantity: 1 },
        ];

  const sessionParams: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    line_items: lineItems,
    success_url: `${params.returnUrl}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${params.returnUrl}/settings`,
    metadata: { userId: params.userId },
    subscription_data: { metadata: { userId: params.userId } },
  };

  if (params.stripeCustomerId) {
    sessionParams.customer = params.stripeCustomerId;
  } else {
    sessionParams.customer_email = params.userEmail;
  }

  const session = await stripe.checkout.sessions.create(sessionParams);
  if (!session.url) throw new Error("Stripe returned no checkout URL.");
  return session.url;
}

/**
 * Creates a Billing Portal session for an existing customer.
 */
export async function createBillingPortalSession(params: {
  stripeCustomerId: string;
  returnUrl: string;
}): Promise<string> {
  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: params.stripeCustomerId,
    return_url: `${params.returnUrl}/settings`,
  });
  return session.url;
}

// ─── Subscription sync helpers ────────────────────────────────────────────────

/**
 * Given an active Stripe subscription, determine the user's plan and add-on state.
 */
export function resolveSubscriptionState(
  subscription: Stripe.Subscription
): { plan: "free" | "pro"; addonAdCreative: boolean } {
  const proPriceId = process.env.STRIPE_PRO_PRICE_ID ?? "";
  const addonPriceId = process.env.STRIPE_AD_CREATOR_ADDON_PRICE_ID ?? "";

  // Only map price IDs if the subscription itself is active/trialing
  if (!["active", "trialing"].includes(subscription.status)) {
    return { plan: "free", addonAdCreative: false };
  }

  const activePriceIds = subscription.items.data.map((item) => item.price.id);

  const hasPro = activePriceIds.includes(proPriceId);
  const hasAddon = activePriceIds.includes(addonPriceId);

  if (!hasPro && !hasAddon) return { plan: "free", addonAdCreative: false };

  return { plan: "pro", addonAdCreative: hasAddon };
}
