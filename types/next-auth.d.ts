import type { DefaultSession } from "next-auth";
import type { Niche, Plan } from "./database";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      plan: Plan;
      addon_ad_creative: boolean;
      primary_niche: Niche | null;
      monthly_hook_usage: number;
    } & DefaultSession["user"];
  }

  interface JWT {
    id?: string;
    plan?: Plan;
    addon_ad_creative?: boolean;
    primary_niche?: Niche | null;
    monthly_hook_usage?: number;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    plan?: Plan;
    addon_ad_creative?: boolean;
    primary_niche?: Niche | null;
    monthly_hook_usage?: number;
  }
}
