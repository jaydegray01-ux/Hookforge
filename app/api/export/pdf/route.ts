import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getUserCapabilities } from "@/lib/capabilities";
import { addUsage } from "@/lib/supabase/db";
import { formatDateTime, sanitizeFilename } from "@/lib/utils";
import { jsPDF } from "jspdf";
import type { GeneratedHook } from "@/types/database";
import { z } from "zod";

// jsPDF runs in Node — no edge runtime restrictions
export const runtime = "nodejs";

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

  const caps = getUserCapabilities(
    session.user.plan,
    session.user.addon_ad_creative,
    session.user.monthly_hook_usage
  );

  if (!caps.pdfExport) {
    return NextResponse.json(
      {
        error: "plan_required",
        message: "PDF export is available on the Pro plan. Upgrade to download PDFs.",
      },
      { status: 403 }
    );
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

  // Build PDF
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  // Header band
  doc.setFillColor(109, 40, 217); // primary purple
  doc.rect(0, 0, pageWidth, 18, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("HookForge", margin, 12);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("hookforge.app", pageWidth - margin, 12, { align: "right" });

  y = 30;
  doc.setTextColor(30, 30, 30);

  // Product info
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text(productName, margin, y);
  y += 8;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Niche: ${niche}  ·  Platform: ${platform}  ·  Tone: ${tone}  ·  Generated: ${formatDateTime(new Date())}`,
    margin,
    y
  );
  y += 6;

  // Divider
  doc.setDrawColor(220, 220, 220);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  doc.setTextColor(30, 30, 30);

  (hooks as GeneratedHook[]).forEach((hook, i) => {
    // Check if we need a new page
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    // Hook number badge
    doc.setFillColor(245, 243, 255);
    doc.roundedRect(margin, y - 4, 7, 7, 1, 1, "F");
    doc.setFontSize(7);
    doc.setTextColor(109, 40, 217);
    doc.setFont("helvetica", "bold");
    doc.text(String(i + 1), margin + 3.5, y + 0.5, { align: "center" });

    // Hook type label
    doc.setFontSize(7);
    doc.setTextColor(130, 100, 200);
    doc.setFont("helvetica", "normal");
    const typeLabel = hook.type.replace(/_/g, " ").toUpperCase();
    doc.text(`${typeLabel} · ${hook.word_count}w`, margin + 10, y + 0.5);
    y += 6;

    // Hook text (wrapped)
    doc.setFontSize(10);
    doc.setTextColor(30, 30, 30);
    doc.setFont("helvetica", "normal");
    const lines = doc.splitTextToSize(hook.hook, contentWidth - 10);
    doc.text(lines as string[], margin + 10, y);
    y += (lines as string[]).length * 5 + 6;

    // Thin separator
    doc.setDrawColor(240, 240, 240);
    doc.line(margin + 10, y - 2, pageWidth - margin, y - 2);
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let p = 1; p <= pageCount; p++) {
    doc.setPage(p);
    doc.setFontSize(8);
    doc.setTextColor(160, 160, 160);
    doc.text(
      `Page ${p} of ${pageCount}  ·  Exported from HookForge`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

  // Log export usage
  try {
    await addUsage(session.user.id, 0, "export");
  } catch {
    // Non-fatal
  }

  return new NextResponse(pdfBuffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="hookforge-${sanitizeFilename(productName)}.pdf"`,
    },
  });
}
