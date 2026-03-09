"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Sparkles,
  History,
  Settings,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "next-auth/react";
import { getUserCapabilities } from "@/lib/capabilities";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/generate", label: "Generate Hooks", icon: Sparkles },
  { href: "/history", label: "My Hooks", icon: History },
  { href: "/settings", label: "Billing & Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const caps = session?.user
    ? getUserCapabilities(
        session.user.plan,
        session.user.addon_ad_creative,
        session.user.monthly_hook_usage
      )
    : null;

  return (
    <aside className="hidden lg:flex w-64 flex-col border-r bg-card h-full">
      {/* Logo */}
      <div className="flex h-16 items-center px-6 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-bold text-lg">HookForge</span>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-4">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href}>
              <span
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA */}
      {caps && caps.planLabel === "Free" && (
        <div className="p-4 border-t">
          <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Upgrade to Pro</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Unlimited hooks, all niches, PDF export for just $15/month.
            </p>
            <Button asChild size="sm" className="w-full">
              <Link href="/settings">Upgrade Now</Link>
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
