import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe, resolveSubscriptionState } from "@/lib/stripe";
import {
  getUserByStripeCustomerId,
  setStripeCustomerId,
  syncUserPlan,
} from "@/lib/supabase/db";

// Stripe requires the raw body for signature verification.
// In the App Router, req.text() already returns the raw body — no special config needed.

export async function POST(req: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const rawBody = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const checkoutSession = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(checkoutSession);
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionChange(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      default:
        // Unhandled event — acknowledge silently
        break;
    }
  } catch (err) {
    console.error(`Webhook handler error for ${event.type}:`, err);
    return NextResponse.json(
      { error: "Webhook handler failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ received: true });
}

// ─── Handlers ─────────────────────────────────────────────────────────────────

async function handleCheckoutCompleted(
  checkoutSession: Stripe.Checkout.Session
) {
  const customerId = checkoutSession.customer as string | null;
  const userId = checkoutSession.metadata?.userId;

  if (!userId) {
    console.error("checkout.session.completed: no userId in metadata");
    return;
  }

  // Persist the Stripe customer ID to the user record
  if (customerId) {
    const stripe = getStripe();
    const subscription = await stripe.subscriptions.retrieve(
      checkoutSession.subscription as string,
      { expand: ["items.data.price"] }
    );

    // Ensure customer ID is saved
    const existingUser = await getUserByStripeCustomerId(customerId);
    if (!existingUser) {
      await setStripeCustomerId(userId, customerId);
    }

    const { plan, addonAdCreative } = resolveSubscriptionState(subscription);
    await syncUserPlan(userId, plan, addonAdCreative);
  }
}

async function handleSubscriptionChange(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  const user = await getUserByStripeCustomerId(customerId);

  if (!user) {
    console.error(
      `customer.subscription.updated: no user for customer ${customerId}`
    );
    return;
  }

  const { plan, addonAdCreative } = resolveSubscriptionState(subscription);
  await syncUserPlan(user.id, plan, addonAdCreative);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  const user = await getUserByStripeCustomerId(customerId);

  if (!user) {
    console.error(
      `customer.subscription.deleted: no user for customer ${customerId}`
    );
    return;
  }

  // Downgrade to free, remove add-on
  await syncUserPlan(user.id, "free", false);
}
