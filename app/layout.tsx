import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "@/components/providers";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "HookForge — Generate Viral Hooks for Product Reviews",
    template: "%s | HookForge",
  },
  description:
    "HookForge is the AI content engine for affiliate marketers and product reviewers. Generate 50 viral hooks in 60 seconds.",
  keywords: [
    "hook generator",
    "affiliate marketing",
    "product review",
    "content creation",
    "TikTok hooks",
    "viral hooks",
  ],
  openGraph: {
    title: "HookForge — Generate Viral Hooks in 60 Seconds",
    description:
      "Turn any product into high-converting hooks. Built for affiliate marketers and content creators.",
    type: "website",
    url: "https://hookforge.app",
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  ),
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
