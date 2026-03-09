import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { addUsage } from "@/lib/supabase/db";
import { formatDateTime } from "@/lib/utils";
import { z } from "zod";

const schema = z.object({
  hooks: z.array(
    z.object({
      hook: z.string(),
      type: z.string(),
      platform: z.string(),
      word_count: z.number(),
    })
  ),
  productName: z.string(),
  niche: z.string(),
  platform: z.string(),
  tone: z.string(),
  hookSetId: z.string().optional().nullable(),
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
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { hooks, productName, niche, platform, tone } = parsed.data;

  const timestamp = formatDateTime(new Date());

  const lines: string[] = [
    "=".repeat(60),
    `HookForge Export`,
    `Generated: ${timestamp}`,
    "=".repeat(60),
    ``,
    `Product:  ${productName}`,
    `Niche:    ${niche}`,
    `Platform: ${platform}`,
    `Tone:     ${tone}`,
    `Hooks:    ${hooks.length}`,
    ``,
    "-".repeat(60),
    ``,
    ...hooks.flatMap((h, i: number) => [
      `${i + 1}. [${h.type.replace(/_/g, " ")} · ${h.word_count}w]`,
      `   ${h.hook}`,
      ``,
    ]),
    "=".repeat(60),
    `Exported from HookForge — hookforge.app`,
  ];

  const text = lines.join("\n");

  // Log export usage
  try {
    await addUsage(session.user.id, 0, "export");
  } catch {
    // Non-fatal
  }

  return new NextResponse(text, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": `attachment; filename="hookforge-export.txt"`,
    },
  });
}
