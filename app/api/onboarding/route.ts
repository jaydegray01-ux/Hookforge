import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { setUserNiche } from "@/lib/supabase/db";
import { NICHES } from "@/config/constants";
import { z } from "zod";
import type { Niche } from "@/types/database";

const schema = z.object({
  niche: z.enum(NICHES as [Niche, ...Niche[]]),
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
    return NextResponse.json({ error: "Invalid niche" }, { status: 400 });
  }

  try {
    await setUserNiche(session.user.id, parsed.data.niche);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("setUserNiche error:", err);
    return NextResponse.json({ error: "Failed to save niche" }, { status: 500 });
  }
}
