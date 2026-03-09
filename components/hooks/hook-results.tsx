"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { HookCard } from "./hook-card";
import { Copy, Download, FileText, Lock } from "lucide-react";
import type { GeneratedHook } from "@/types/database";
import { getUserCapabilities } from "@/lib/capabilities";
import Link from "next/link";

interface HookResultsProps {
  hooks: GeneratedHook[];
  hookSetId: string;
  productName: string;
  niche: string;
  platform: string;
  tone: string;
  onReset: () => void;
}

export function HookResults({
  hooks,
  hookSetId,
  productName,
  niche,
  platform,
  tone,
  onReset,
}: HookResultsProps) {
  const { data: session } = useSession();
  const [exportingPdf, setExportingPdf] = useState(false);

  const caps = session?.user
    ? getUserCapabilities(
        session.user.plan,
        session.user.addon_ad_creative,
        session.user.monthly_hook_usage
      )
    : null;

  async function handleCopyAll() {
    const text = hooks.map((h, i) => `${i + 1}. ${h.hook}`).join("\n\n");
    await navigator.clipboard.writeText(text);
    toast.success("All hooks copied to clipboard!");
  }

  async function handleTextExport() {
    try {
      const res = await fetch("/api/export/text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hookSetId, hooks, productName, niche, platform, tone }),
      });

      if (!res.ok) {
        toast.error("Export failed. Please try again.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hookforge-${productName.replace(/\s+/g, "-").toLowerCase()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Text file downloaded!");
    } catch {
      toast.error("Export failed. Please try again.");
    }
  }

  async function handlePdfExport() {
    if (!caps?.pdfExport) {
      toast.error("PDF export is a Pro feature. Upgrade to download PDFs.");
      return;
    }

    setExportingPdf(true);
    try {
      const res = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hookSetId, hooks, productName, niche, platform, tone }),
      });

      if (!res.ok) {
        const data = (await res.json()) as { message?: string };
        toast.error(data.message ?? "PDF export failed.");
        return;
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `hookforge-${productName.replace(/\s+/g, "-").toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded!");
    } catch {
      toast.error("PDF export failed. Please try again.");
    } finally {
      setExportingPdf(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>
                {hooks.length} Hooks Generated
              </CardTitle>
              <CardDescription>
                {productName} · {niche} · {platform} · {tone}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={onReset}>
              Generate More
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={handleCopyAll}>
              <Copy className="mr-1.5 h-3.5 w-3.5" />
              Copy All
            </Button>

            <Button variant="outline" size="sm" onClick={handleTextExport}>
              <FileText className="mr-1.5 h-3.5 w-3.5" />
              Export .txt
            </Button>

            {caps?.pdfExport ? (
              <Button
                variant="outline"
                size="sm"
                onClick={handlePdfExport}
                disabled={exportingPdf}
              >
                <Download className="mr-1.5 h-3.5 w-3.5" />
                {exportingPdf ? "Generating PDF..." : "Export PDF"}
              </Button>
            ) : (
              <Button variant="outline" size="sm" asChild>
                <Link href="/settings">
                  <Lock className="mr-1.5 h-3.5 w-3.5" />
                  PDF Export (Pro)
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {hooks.map((hook, i) => (
          <HookCard key={i} hook={hook} index={i} />
        ))}
      </div>

      {!caps?.isUnlimited && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Want more hooks?</p>
              <p className="text-xs text-muted-foreground">
                Upgrade to Pro for unlimited hooks across all niches.
              </p>
            </div>
            <Button asChild size="sm">
              <Link href="/settings">Upgrade for $15/mo</Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
