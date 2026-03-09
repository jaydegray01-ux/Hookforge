-- ============================================================
-- HookForge Migration: 002_allow_zero_credits_in_usage_logs.sql
-- Allow credits_used = 0 so that zero-cost actions (e.g. exports)
-- can be recorded in usage_logs without violating the CHECK constraint.
-- ============================================================

ALTER TABLE usage_logs
  DROP CONSTRAINT IF EXISTS usage_logs_credits_used_check;

ALTER TABLE usage_logs
  ADD CONSTRAINT usage_logs_credits_used_check CHECK (credits_used >= 0);
