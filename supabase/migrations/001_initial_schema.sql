-- ============================================================
-- HookForge Initial Schema
-- Migration: 001_initial_schema.sql
-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── users ────────────────────────────────────────────────────────────────────
-- TODO: Enable RLS on this table before going to production:
--   ALTER TABLE users ENABLE ROW LEVEL SECURITY;
--   CREATE POLICY "Users can read own row" ON users FOR SELECT USING (auth.uid()::text = id::text);
--   CREATE POLICY "Users can update own row" ON users FOR UPDATE USING (auth.uid()::text = id::text);
--
-- Note: We use NextAuth (not Supabase Auth), so auth.uid() won't work directly.
-- Access control is enforced at the API layer using the service role key.
-- RLS can be added later if a Supabase Auth migration occurs.

CREATE TABLE IF NOT EXISTS users (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email              TEXT UNIQUE NOT NULL,
  name               TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  plan               TEXT NOT NULL DEFAULT 'free'
                       CHECK (plan IN ('free', 'pro', 'pro_ads')),
  stripe_customer_id TEXT UNIQUE,
  addon_ad_creative  BOOLEAN NOT NULL DEFAULT FALSE,
  monthly_hook_usage INTEGER NOT NULL DEFAULT 0 CHECK (monthly_hook_usage >= 0),
  last_reset_date    DATE NOT NULL DEFAULT CURRENT_DATE,
  primary_niche      TEXT
                       CHECK (primary_niche IN ('tech','beauty','home','fashion','fitness','other'))
);

CREATE INDEX IF NOT EXISTS idx_users_email             ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_stripe_customer   ON users (stripe_customer_id);

-- ─── hooks ────────────────────────────────────────────────────────────────────
-- TODO: Enable RLS before production:
--   ALTER TABLE hooks ENABLE ROW LEVEL SECURITY;
--   CREATE POLICY "Users can manage own hooks" ON hooks USING (user_id = <resolved_user_id>);

CREATE TABLE IF NOT EXISTS hooks (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  product_name     TEXT NOT NULL,
  product_url      TEXT,
  niche            TEXT NOT NULL
                     CHECK (niche IN ('tech','beauty','home','fashion','fitness','other')),
  platform         TEXT NOT NULL
                     CHECK (platform IN ('TikTok','Instagram','YouTube','Blog')),
  tone             TEXT NOT NULL
                     CHECK (tone IN ('Casual','Professional','Enthusiastic','Educational')),
  generated_hooks  JSONB NOT NULL DEFAULT '[]'::JSONB,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_hooks_user_id    ON hooks (user_id);
CREATE INDEX IF NOT EXISTS idx_hooks_created_at ON hooks (created_at DESC);

-- ─── ad_creatives ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ad_creatives (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  hook_id        UUID NOT NULL REFERENCES hooks (id) ON DELETE CASCADE,
  product_name   TEXT NOT NULL,
  affiliate_link TEXT,
  ad_variations  JSONB NOT NULL DEFAULT '[]'::JSONB,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ad_creatives_user_id ON ad_creatives (user_id);
CREATE INDEX IF NOT EXISTS idx_ad_creatives_hook_id ON ad_creatives (hook_id);

-- ─── usage_logs ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usage_logs (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  action_type  TEXT NOT NULL
                 CHECK (action_type IN ('hook_generation','ad_generation','ad_preview','export')),
  credits_used INTEGER NOT NULL DEFAULT 1 CHECK (credits_used > 0),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id    ON usage_logs (user_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_created_at ON usage_logs (created_at DESC);

-- ─── Helper function: atomic usage increment ─────────────────────────────────
-- Used by lib/supabase/db.ts addUsage() as a fallback RPC call.
-- If you prefer not to use RPC, the app also handles it with a direct update.
CREATE OR REPLACE FUNCTION increment_hook_usage(p_user_id UUID, p_credits INTEGER)
RETURNS VOID
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE users
  SET monthly_hook_usage = monthly_hook_usage + p_credits
  WHERE id = p_user_id;
END;
$$;
