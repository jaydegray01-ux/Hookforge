"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Chrome } from "lucide-react";

interface SignInButtonProps {
  callbackUrl?: string;
  size?: "default" | "lg" | "sm";
  className?: string;
  label?: string;
}

export function SignInButton({
  callbackUrl = "/dashboard",
  size = "default",
  className,
  label = "Continue with Google",
}: SignInButtonProps) {
  return (
    <Button
      size={size}
      className={className}
      onClick={() => signIn("google", { callbackUrl })}
    >
      <Chrome className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
