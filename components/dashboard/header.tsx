"use client";

import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/auth/user-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getUserCapabilities } from "@/lib/capabilities";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/generate": "Generate Hooks",
  "/history": "My Hooks",
  "/settings": "Billing & Settings",
};

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/generate", label: "Generate" },
  { href: "/history", label: "My Hooks" },
  { href: "/settings", label: "Settings" },
];

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const title = PAGE_TITLES[pathname] ?? "HookForge";

  const caps = session?.user
    ? getUserCapabilities(
        session.user.plan,
        session.user.addon_ad_creative,
        session.user.monthly_hook_usage
      )
    : null;

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-4 lg:px-6">
      {/* Mobile menu */}
      <div className="flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild className="lg:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {NAV_ITEMS.map(({ href, label }) => (
              <DropdownMenuItem key={href} asChild>
                <Link href={href}>{label}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Mobile logo */}
        <Link href="/dashboard" className="flex items-center gap-2 lg:hidden">
          <div className="h-6 w-6 rounded bg-primary flex items-center justify-center">
            <Zap className="h-3.5 w-3.5 text-primary-foreground" />
          </div>
          <span className="font-bold">HookForge</span>
        </Link>

        <h1 className="hidden lg:block text-lg font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-3">
        {caps && caps.planLabel === "Free" && (
          <Button asChild size="sm" className="hidden sm:flex gap-1.5">
            <Link href="/settings">
              <Sparkles className="h-3.5 w-3.5" />
              Upgrade
            </Link>
          </Button>
        )}
        <UserMenu />
      </div>
    </header>
  );
}
