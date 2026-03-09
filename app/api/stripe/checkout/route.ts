import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  createProCheckoutSession,
  createAddonCheckoutSession,
} from "@/lib/stripe";
import { getUserById } from "@/lib/supabase/db";
import { hasProAccess } from "@/lib/capabilities";
import { z } from "zod";

const schema = z.object({
  type: z.enum(["pro", "addon"]),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid checkout type" }, { status: 400 });
  }

  const { type } = parsed.data;
  const userId = session.user.id;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const user = await getUserById(userId);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    let url: string;

    if (type === "pro") {
      // Prevent re-purchasing Pro
      if (hasProAccess(user.plan, user.addon_ad_creative)) {
        return NextResponse.json(
          { error: "Already on Pro plan" },
          { status: 400 }
        );
      }
      url = await createProCheckoutSession({
        userId,
        userEmail: user.email,
        stripeCustomerId: user.stripe_customer_id,
        returnUrl: appUrl,
      });
    } else {
      // Addon
      if (user.addon_ad_creative) {
        return NextResponse.json(
          { error: "Ad Creator add-on already active" },
          { status: 400 }
        );
      }
      url = await createAddonCheckoutSession({
        userId,
        userEmail: user.email,
        stripeCustomerId: user.stripe_customer_id,
        hasPro: hasProAccess(user.plan, user.addon_ad_creative),
        returnUrl: appUrl,
      });
    }

    return NextResponse.json({ url });
  } catch (err) {
    console.error("Stripe checkout error:", err);
    return NextResponse.json(
      { error: "Could not create checkout session" },
      { status: 500 }
    );
  }
}
