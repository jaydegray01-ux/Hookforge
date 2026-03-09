import type { Metadata } from "next";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SignInButton } from "@/components/auth/sign-in-button";
import { Zap } from "lucide-react";

export const metadata: Metadata = { title: "Sign In" };

export default async function SignInPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    // Already signed in — redirect based on onboarding state
    if (!session.user.primary_niche) {
      redirect("/onboarding");
    }
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8">
        {/* Logo */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="h-8 w-8 rounded-md bg-primary flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl">HookForge</span>
          </Link>
          <h1 className="text-2xl font-bold">Welcome to HookForge</h1>
          <p className="text-muted-foreground">
            Sign in to start generating viral hooks for your product reviews.
          </p>
        </div>

        {/* Sign-in card */}
        <div className="bg-white rounded-xl border shadow-sm p-8 space-y-6">
          <SignInButton
            size="lg"
            className="w-full"
            label="Continue with Google"
          />
          <p className="text-xs text-center text-muted-foreground">
            By signing in, you agree to our{" "}
            <Link href="/" className="underline hover:text-foreground">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/" className="underline hover:text-foreground">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground underline">
            ← Back to homepage
          </Link>
        </p>
      </div>
    </div>
  );
}
