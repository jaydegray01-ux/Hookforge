import { NextRequest, NextResponse } from "next/server";
import { resetAllMonthlyUsage } from "@/lib/supabase/db";

/**
 * Cron endpoint: resets monthly_hook_usage for all users whose last_reset_date
 * is in a prior calendar month.
 *
 * Invoke monthly via Vercel Cron (see vercel.json).
 * The CRON_SECRET header protects this route from public access.
 */
export async function GET(req: NextRequest) {
  const secret = req.headers.get("x-cron-secret");
  if (secret !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const count = await resetAllMonthlyUsage();
    console.log(`Monthly usage reset: ${count} users reset.`);
    return NextResponse.json({ reset: count });
  } catch (err) {
    console.error("Cron reset-usage error:", err);
    return NextResponse.json({ error: "Reset failed" }, { status: 500 });
  }
}
