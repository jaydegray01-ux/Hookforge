import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getUserById } from "@/lib/supabase/db";
import { getUserCapabilities, getRemainingHooks } from "@/lib/capabilities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UsageBar } from "@/components/dashboard/usage-bar";
import { Sparkles, History, Settings, Zap } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/sign-in");

  const user = await getUserById(session.user.id);
  if (!user) redirect("/sign-in");

  const caps = getUserCapabilities(user.plan, user.addon_ad_creative, user.monthly_hook_usage);
  const remaining = getRemainingHooks(user.plan, user.addon_ad_creative, user.monthly_hook_usage);
  const firstName = user.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold">Hey {firstName} 👋</h2>
        <p className="text-muted-foreground mt-1">
          Ready to create some viral hooks? Let&apos;s go.
        </p>
      </div>

      {/* Usage */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Monthly Usage</CardTitle>
        </CardHeader>
        <CardContent>
          <UsageBar caps={caps} monthlyUsage={user.monthly_hook_usage} />
          {!caps.isUnlimited && remaining <= 10 && remaining > 0 && (
            <p className="text-sm text-amber-600 mt-3">
              Running low on hooks.{" "}
              <Link href="/settings" className="font-medium underline">
                Upgrade to Pro
              </Link>{" "}
              for unlimited hooks.
            </p>
          )}
          {!caps.isUnlimited && remaining === 0 && (
            <p className="text-sm text-red-600 mt-3">
              You&apos;ve hit your monthly limit.{" "}
              <Link href="/settings" className="font-medium underline">
                Upgrade to Pro
              </Link>{" "}
              to keep generating.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="border-primary/20 hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <CardTitle className="text-base">Generate Hooks</CardTitle>
              <CardDescription className="text-sm mt-1">
                Create platform-optimized hooks for any product in seconds.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="w-full">
              <Link href="/generate">
                <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                Start Generating
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
              <History className="h-5 w-5 text-secondary-foreground" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <CardTitle className="text-base">My Hooks</CardTitle>
              <CardDescription className="text-sm mt-1">
                Browse and copy from all your previously generated hooks.
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link href="/history">View History</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <div className="h-9 w-9 rounded-lg bg-secondary flex items-center justify-center">
              <Settings className="h-5 w-5 text-secondary-foreground" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <CardTitle className="text-base">Billing & Plan</CardTitle>
              <CardDescription className="text-sm mt-1">
                {caps.planLabel === "Free"
                  ? "Upgrade to Pro for unlimited hooks and all niches."
                  : "Manage your subscription and billing details."}
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="outline" className="w-full">
              <Link href="/settings">
                {caps.planLabel === "Free" ? (
                  <>
                    <Zap className="mr-1.5 h-3.5 w-3.5" />
                    Upgrade
                  </>
                ) : (
                  "Manage Plan"
                )}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Free plan info */}
      {!caps.isUnlimited && (
        <Card className="bg-slate-50 border-dashed">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">Free plan:</strong> You have{" "}
              {remaining} hook{remaining !== 1 ? "s" : ""} remaining this month.
              Generate in batches of 5 or 10. After using 20 hooks, you can
              spend 5 remaining on an Ad Preview.{" "}
              <Link href="/settings" className="text-primary hover:underline font-medium">
                Upgrade to Pro
              </Link>{" "}
              for unlimited hooks.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
