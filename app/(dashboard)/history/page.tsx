import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getHookHistory } from "@/lib/supabase/db";
import { HistoryGroup } from "@/components/hooks/history-group";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { History, Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "My Hooks" };

export default async function HistoryPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/sign-in");

  const hookSets = await getHookHistory(session.user.id, 30);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">My Hooks</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {hookSets.length > 0
              ? `${hookSets.length} generation${hookSets.length !== 1 ? "s" : ""} saved`
              : "No hooks generated yet"}
          </p>
        </div>
        <Button asChild size="sm">
          <Link href="/generate">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            New Generation
          </Link>
        </Button>
      </div>

      {hookSets.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 border-2 border-dashed rounded-xl">
          <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
            <History className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">No hooks yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Generate your first set of hooks and they&apos;ll appear here.
            </p>
          </div>
          <Button asChild>
            <Link href="/generate">Generate Your First Hooks</Link>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {hookSets.map((hs) => (
            <HistoryGroup key={hs.id} hookSet={hs} />
          ))}
        </div>
      )}
    </div>
  );
}
