import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Zap,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  LayoutTemplate,
  Filter,
  History,
  Check,
  TrendingUp,
} from "lucide-react";
import { PRICING } from "@/config/constants";

export const metadata: Metadata = {
  title: "HookForge — Generate Viral Hooks for Product Reviews",
  description:
    "Stop staring at blank screens. HookForge generates 50 viral hooks in 60 seconds for affiliate marketers and product reviewers.",
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "Hook Generator",
    description:
      "Generate niche-specific, platform-optimized hooks using advanced AI trained on viral content patterns.",
  },
  {
    icon: LayoutTemplate,
    title: "Platform Optimizer",
    description:
      "TikTok, Instagram, YouTube, and Blog — each hook is calibrated to the platform's native style and length.",
  },
  {
    icon: Filter,
    title: "Niche Filters",
    description:
      "Tech, beauty, home, fashion, fitness — hooks that sound like they came from a real niche creator, not a generic AI.",
  },
  {
    icon: History,
    title: "Hook History",
    description:
      "Save every generation and revisit your best hooks any time. No more losing great copy.",
  },
  {
    icon: TrendingUp,
    title: "Canva Export",
    description:
      "Coming soon — export your hooks directly into Canva templates for instant visual content creation.",
    badge: "Pro — Coming Soon",
  },
  {
    icon: Zap,
    title: "Bulk Generation",
    description:
      "Coming soon — generate hooks for entire product catalogues in a single run.",
    badge: "Pro — Coming Soon",
  },
];

const PROBLEMS = [
  "You spend hours writing hooks that still don't convert",
  "Low-converting hooks cost you real commissions every week",
  "Generic AI gives you the same bland output as everyone else",
  "Manual formatting slows down your publishing workflow",
];

const FAQS = [
  {
    q: "What is a hook?",
    a: "A hook is the first line of your video, caption, or blog post. It determines whether someone keeps watching/reading or scrolls past. A strong hook can double or triple your content performance.",
  },
  {
    q: "What niches does HookForge support?",
    a: "Free plan includes the tech niche. Pro unlocks tech, beauty, home, fashion, fitness, and other — covering the most popular affiliate marketing categories.",
  },
  {
    q: "Which platforms are supported?",
    a: "TikTok, Instagram, YouTube, and Blog. Each platform gets hooks optimized for its native format and audience expectations.",
  },
  {
    q: "How many hooks can I generate for free?",
    a: "25 hooks per month on the free plan, in batches of 5 or 10. Pro is unlimited.",
  },
  {
    q: "Can I cancel my Pro plan at any time?",
    a: "Yes — cancel any time from the billing portal. Your Pro access continues until the end of the billing period.",
  },
  {
    q: "What is the Ad Creator add-on?",
    a: "The Ad Creator add-on ($10/month on top of Pro) unlocks full ad creative generation — turning your hooks into complete ad scripts and variations.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary flex items-center justify-center">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold text-lg">HookForge</span>
          </Link>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/sign-in">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/sign-in">Start Free</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="container py-24 text-center space-y-8">
        <Badge variant="secondary" className="px-4 py-1.5 text-sm">
          ✦ Built for affiliate marketers &amp; product reviewers
        </Badge>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight max-w-4xl mx-auto leading-tight">
          Stop Staring at Blank Screens—
          <span className="text-primary"> Generate 50 Viral Hooks</span> in 60 Seconds
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          HookForge is the AI content engine built for affiliate marketers and product reviewers.
          Turn any product into high-converting hooks and scripts faster, then upgrade for exports
          and advanced workflows.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" className="px-8 text-base" asChild>
            <Link href="/sign-in">
              <Sparkles className="mr-2 h-5 w-5" />
              Start Free — No Credit Card
            </Link>
          </Button>
          <Button size="lg" variant="outline" className="px-8 text-base" asChild>
            <Link href="#pricing">See Pricing</Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Free plan: 25 hooks/month · No credit card required
        </p>
      </section>

      {/* Problem */}
      <section className="bg-slate-50 py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-4 mb-14">
            <h2 className="text-3xl font-bold">
              Every minute you spend writing hooks is a minute not earning
            </h2>
            <p className="text-muted-foreground text-lg">
              Affiliate marketers live and die by their opening lines.
              The problem is, great hooks are hard to write consistently.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {PROBLEMS.map((problem) => (
              <div key={problem} className="flex items-start gap-3 p-4 rounded-lg bg-white border border-red-100">
                <AlertCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-sm">{problem}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container">
          <div className="text-center space-y-4 mb-14">
            <Badge variant="secondary">The Solution</Badge>
            <h2 className="text-3xl font-bold">AI that actually knows your niche</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              HookForge isn&apos;t a generic AI wrapper. It&apos;s purpose-built for affiliate
              content — trained on what actually stops scrollers and drives clicks.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, description, badge }) => (
              <Card key={title}>
                <CardHeader className="pb-2">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-base">{title}</CardTitle>
                  {badge && <Badge variant="secondary" className="text-xs w-fit">{badge}</Badge>}
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof stats */}
      <section className="bg-primary/5 py-20">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-3xl font-bold">Stop writing. Start publishing.</h2>
            <p className="text-muted-foreground text-lg leading-relaxed">
              HookForge is purpose-built for creators who need to move fast. Whether you&apos;re
              reviewing gadgets, skincare, or fitness gear — your hooks should feel native to your
              niche, optimized for your platform, and ready to use immediately.
            </p>
            <div className="grid sm:grid-cols-3 gap-6 pt-4">
              {[
                { stat: "50", label: "Hooks in 60 seconds" },
                { stat: "6", label: "Niches supported" },
                { stat: "4", label: "Platforms optimized" },
              ].map(({ stat, label }) => (
                <div key={label} className="text-center">
                  <div className="text-4xl font-bold text-primary">{stat}</div>
                  <div className="text-sm text-muted-foreground mt-1">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="container">
          <div className="text-center space-y-4 mb-14">
            <h2 className="text-3xl font-bold">Simple, transparent pricing</h2>
            <p className="text-muted-foreground text-lg">Start free. Upgrade when you need more.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {/* Free */}
            <Card>
              <CardHeader>
                <CardTitle>{PRICING.free.name}</CardTitle>
                <CardDescription>{PRICING.free.description}</CardDescription>
                <div className="pt-2"><span className="text-3xl font-bold">$0</span></div>
              </CardHeader>
              <CardContent className="space-y-2">
                {PRICING.free.features.map((f) => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
                {PRICING.free.limitations.map((l) => (
                  <div key={l} className="flex items-start gap-2 opacity-50">
                    <span className="text-sm mt-0.5">✕</span>
                    <span className="text-sm">{l}</span>
                  </div>
                ))}
              </CardContent>
              <div className="p-6 pt-0">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/sign-in">Get Started Free</Link>
                </Button>
              </div>
            </Card>

            {/* Pro */}
            <Card className="border-primary shadow-md shadow-primary/10 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <Badge className="px-3 text-xs">Most Popular</Badge>
              </div>
              <CardHeader>
                <CardTitle>{PRICING.pro.name}</CardTitle>
                <CardDescription>{PRICING.pro.description}</CardDescription>
                <div className="pt-2">
                  <span className="text-3xl font-bold">$15</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {PRICING.pro.features.map((f) => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
                {PRICING.pro.limitations.map((l) => (
                  <div key={l} className="flex items-start gap-2 opacity-50">
                    <span className="text-sm mt-0.5">✕</span>
                    <span className="text-sm">{l}</span>
                  </div>
                ))}
              </CardContent>
              <div className="p-6 pt-0">
                <Button className="w-full" asChild>
                  <Link href="/sign-in">Start Pro</Link>
                </Button>
              </div>
            </Card>

            {/* Pro + Ad Creator */}
            <Card>
              <CardHeader>
                <CardTitle>{PRICING.pro_ads.name}</CardTitle>
                <CardDescription>{PRICING.pro_ads.description}</CardDescription>
                <div className="pt-2">
                  <span className="text-3xl font-bold">$25</span>
                  <span className="text-sm text-muted-foreground">/month</span>
                  <div className="text-xs text-muted-foreground mt-1">Pro $15 + Ad Creator add-on $10</div>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {PRICING.pro_ads.features.map((f) => (
                  <div key={f} className="flex items-start gap-2">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                    <span className="text-sm">{f}</span>
                  </div>
                ))}
              </CardContent>
              <div className="p-6 pt-0">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/sign-in">Start with Ad Creator</Link>
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-20">
        <div className="container max-w-3xl">
          <div className="text-center space-y-4 mb-14">
            <h2 className="text-3xl font-bold">Frequently asked questions</h2>
          </div>
          <div className="space-y-4">
            {FAQS.map(({ q, a }) => (
              <Card key={q}>
                <CardContent className="p-6 space-y-2">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-medium">{q}</p>
                      <p className="text-sm text-muted-foreground leading-relaxed">{a}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24">
        <div className="container text-center space-y-8">
          <h2 className="text-4xl font-bold">Your next viral hook is 60 seconds away</h2>
          <p className="text-xl text-muted-foreground max-w-xl mx-auto">
            Join affiliate marketers and product reviewers already using HookForge to ship content faster.
          </p>
          <Button size="lg" className="px-10 text-base" asChild>
            <Link href="/sign-in">
              <Sparkles className="mr-2 h-5 w-5" />
              Start Free Today
            </Link>
          </Button>
          <p className="text-sm text-muted-foreground">
            Free plan · No credit card · Upgrade any time
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded bg-primary flex items-center justify-center">
              <Zap className="h-3 w-3 text-white" />
            </div>
            <span className="font-medium text-foreground">HookForge</span>
          </div>
          <p>© {new Date().getFullYear()} HookForge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
