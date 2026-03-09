import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getOrCreateUser, getUserByEmail } from "@/lib/supabase/db";
import type { Plan, Niche } from "@/types/database";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],

  session: { strategy: "jwt" },

  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;
      try {
        await getOrCreateUser({ email: user.email, name: user.name });
        return true;
      } catch (err) {
        console.error("signIn callback error:", err);
        return false;
      }
    },

    async jwt({ token, trigger }) {
      // Refresh DB data on sign-in or explicit update
      if (trigger === "signIn" || trigger === "update" || !token.id) {
        if (token.email) {
          try {
            const dbUser = await getUserByEmail(token.email as string);
            if (dbUser) {
              token.id = dbUser.id;
              token.plan = dbUser.plan as Plan;
              token.addon_ad_creative = dbUser.addon_ad_creative;
              token.primary_niche = dbUser.primary_niche as Niche | null;
              token.monthly_hook_usage = dbUser.monthly_hook_usage;
            }
          } catch (err) {
            console.error("jwt callback db fetch error:", err);
          }
        }
      }
      return token;
    },

    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = (token.id as string) ?? "";
        session.user.plan = (token.plan as Plan) ?? "free";
        session.user.addon_ad_creative =
          (token.addon_ad_creative as boolean) ?? false;
        session.user.primary_niche =
          (token.primary_niche as Niche | null) ?? null;
        session.user.monthly_hook_usage =
          (token.monthly_hook_usage as number) ?? 0;
      }
      return session;
    },
  },

  pages: {
    signIn: "/sign-in",
    error: "/sign-in",
  },

  secret: process.env.NEXTAUTH_SECRET,
};
