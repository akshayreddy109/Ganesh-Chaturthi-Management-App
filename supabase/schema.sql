-- Ganesh Committee Management App — Supabase Schema
-- Run this in the Supabase SQL Editor (Dashboard → SQL → New query)

-- ─────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS members (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  phone       TEXT,
  address     TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS donations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  donor_name      TEXT NOT NULL,
  phone           TEXT,
  amount          NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  payment_mode    TEXT NOT NULL DEFAULT 'Cash',
  transaction_id  TEXT,
  receipt_number  TEXT UNIQUE,
  notes           TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS expenses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  category    TEXT,
  amount      NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  description TEXT,
  bill_image  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS settings (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  committee_name  TEXT,
  committee_logo  TEXT,
  festival_year   TEXT
);

-- ─────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_donations_created_at ON donations (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_created_at ON expenses (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_members_created_at ON members (created_at DESC);

-- ─────────────────────────────────────────────
-- Row Level Security (open access — no auth)
-- ─────────────────────────────────────────────

ALTER TABLE members   ENABLE ROW LEVEL SECURITY;
ALTER TABLE donations ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses  ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings  ENABLE ROW LEVEL SECURITY;

-- Members
CREATE POLICY "members_select" ON members FOR SELECT USING (true);
CREATE POLICY "members_insert" ON members FOR INSERT WITH CHECK (true);
CREATE POLICY "members_update" ON members FOR UPDATE USING (true);
CREATE POLICY "members_delete" ON members FOR DELETE USING (true);

-- Donations
CREATE POLICY "donations_select" ON donations FOR SELECT USING (true);
CREATE POLICY "donations_insert" ON donations FOR INSERT WITH CHECK (true);
CREATE POLICY "donations_update" ON donations FOR UPDATE USING (true);
CREATE POLICY "donations_delete" ON donations FOR DELETE USING (true);

-- Expenses
CREATE POLICY "expenses_select" ON expenses FOR SELECT USING (true);
CREATE POLICY "expenses_insert" ON expenses FOR INSERT WITH CHECK (true);
CREATE POLICY "expenses_update" ON expenses FOR UPDATE USING (true);
CREATE POLICY "expenses_delete" ON expenses FOR DELETE USING (true);

-- Settings
CREATE POLICY "settings_select" ON settings FOR SELECT USING (true);
CREATE POLICY "settings_insert" ON settings FOR INSERT WITH CHECK (true);
CREATE POLICY "settings_update" ON settings FOR UPDATE USING (true);
CREATE POLICY "settings_delete" ON settings FOR DELETE USING (true);

-- ─────────────────────────────────────────────
-- Default settings row (committee info)
-- ─────────────────────────────────────────────

INSERT INTO settings (committee_name, committee_logo, festival_year)
SELECT
  'శ్రీ విఘ్నేశ్వర ఉత్సవ కమిటీ',
  '/logo.png',
  '2026'
WHERE NOT EXISTS (SELECT 1 FROM settings);
