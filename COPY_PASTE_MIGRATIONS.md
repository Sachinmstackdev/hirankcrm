# 📋 Quick Copy-Paste: Database Migrations

## Instructions

1. Open your Supabase project: https://app.supabase.com
2. Go to **SQL Editor** → Click **"New query"**
3. Copy the SQL below (entire block)
4. Paste into SQL Editor
5. Click **"Run"**
6. Wait for "Success. No rows returned"

---

## SQL Migration (Copy Everything Below)

```sql
-- HiRank CRM - Combined Migration Script
-- Run this entire script in your Supabase SQL Editor

-- ============================================
-- Migration 1: Core CRM Schema
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create niches table
CREATE TABLE IF NOT EXISTS niches (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create sheets table
CREATE TABLE IF NOT EXISTS sheets (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  niche_id uuid NOT NULL REFERENCES niches(id) ON DELETE CASCADE,
  sheet_name text NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

-- Create sheet_fields table
CREATE TABLE IF NOT EXISTS sheet_fields (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  sheet_id uuid NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  field_name text NOT NULL,
  field_type text NOT NULL,
  field_options jsonb DEFAULT '{}'::jsonb,
  required boolean DEFAULT false,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create sheet_rows table
CREATE TABLE IF NOT EXISTS sheet_rows (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  sheet_id uuid NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sheet_row_values table
CREATE TABLE IF NOT EXISTS sheet_row_values (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  row_id uuid NOT NULL REFERENCES sheet_rows(id) ON DELETE CASCADE,
  field_id uuid NOT NULL REFERENCES sheet_fields(id) ON DELETE CASCADE,
  value text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE(row_id, field_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_sheets_niche_id ON sheets(niche_id);
CREATE INDEX IF NOT EXISTS idx_sheet_fields_sheet_id ON sheet_fields(sheet_id);
CREATE INDEX IF NOT EXISTS idx_sheet_rows_sheet_id ON sheet_rows(sheet_id);
CREATE INDEX IF NOT EXISTS idx_sheet_row_values_row_id ON sheet_row_values(row_id);
CREATE INDEX IF NOT EXISTS idx_sheet_row_values_field_id ON sheet_row_values(field_id);

-- Enable Row Level Security
ALTER TABLE niches ENABLE ROW LEVEL SECURITY;
ALTER TABLE sheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE sheet_fields ENABLE ROW LEVEL SECURITY;
ALTER TABLE sheet_rows ENABLE ROW LEVEL SECURITY;
ALTER TABLE sheet_row_values ENABLE ROW LEVEL SECURITY;

-- Create policies for full access (can be refined based on auth requirements)
DROP POLICY IF EXISTS "Allow all operations on niches" ON niches;
CREATE POLICY "Allow all operations on niches"
  ON niches FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on sheets" ON sheets;
CREATE POLICY "Allow all operations on sheets"
  ON sheets FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on sheet_fields" ON sheet_fields;
CREATE POLICY "Allow all operations on sheet_fields"
  ON sheet_fields FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on sheet_rows" ON sheet_rows;
CREATE POLICY "Allow all operations on sheet_rows"
  ON sheet_rows FOR ALL
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all operations on sheet_row_values" ON sheet_row_values;
CREATE POLICY "Allow all operations on sheet_row_values"
  ON sheet_row_values FOR ALL
  USING (true)
  WITH CHECK (true);

-- ============================================
-- Migration 2: Google Sheets Integration
-- ============================================

CREATE TABLE IF NOT EXISTS google_sheets_connections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  niche_id uuid NOT NULL REFERENCES niches(id) ON DELETE CASCADE,
  sheet_id uuid NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  google_sheet_id text NOT NULL,
  google_sheet_name text NOT NULL,
  access_token text NOT NULL,
  refresh_token text NOT NULL,
  token_expiry timestamptz NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE google_sheets_connections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage their niche Google Sheets connections" ON google_sheets_connections;
CREATE POLICY "Users can manage their niche Google Sheets connections"
  ON google_sheets_connections FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = google_sheets_connections.niche_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = google_sheets_connections.niche_id
    )
  );

-- ============================================
-- Migration 3: Follow-ups Calendar System
-- ============================================

CREATE TABLE IF NOT EXISTS follow_ups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  niche_id uuid NOT NULL REFERENCES niches(id) ON DELETE CASCADE,
  sheet_id uuid NOT NULL REFERENCES sheets(id) ON DELETE CASCADE,
  row_id uuid NOT NULL REFERENCES sheet_rows(id) ON DELETE CASCADE,
  follow_up_date date NOT NULL,
  title text NOT NULL,
  notes text,
  completed boolean DEFAULT false,
  completed_at timestamptz,
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view follow-ups for their niches" ON follow_ups;
CREATE POLICY "Users can view follow-ups for their niches"
  ON follow_ups FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

DROP POLICY IF EXISTS "Users can create follow-ups for their niches" ON follow_ups;
CREATE POLICY "Users can create follow-ups for their niches"
  ON follow_ups FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

DROP POLICY IF EXISTS "Users can update follow-ups for their niches" ON follow_ups;
CREATE POLICY "Users can update follow-ups for their niches"
  ON follow_ups FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

DROP POLICY IF EXISTS "Users can delete follow-ups for their niches" ON follow_ups;
CREATE POLICY "Users can delete follow-ups for their niches"
  ON follow_ups FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

CREATE INDEX IF NOT EXISTS idx_follow_ups_niche_id ON follow_ups(niche_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_follow_up_date ON follow_ups(follow_up_date);
CREATE INDEX IF NOT EXISTS idx_follow_ups_completed ON follow_ups(completed);
CREATE INDEX IF NOT EXISTS idx_follow_ups_row_id ON follow_ups(row_id);

-- ============================================
-- Migration 4: Social Profiles System
-- ============================================

CREATE TABLE IF NOT EXISTS social_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  row_id uuid NOT NULL REFERENCES sheet_rows(id) ON DELETE CASCADE,
  platform text NOT NULL,
  profile_link text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE social_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can create social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can update social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can delete social profiles for their rows" ON social_profiles;

-- Create policy that allows all operations (matching other tables)
CREATE POLICY "Allow all operations on social_profiles"
  ON social_profiles FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_social_profiles_row_id ON social_profiles(row_id);
CREATE INDEX IF NOT EXISTS idx_social_profiles_platform ON social_profiles(platform);

-- ============================================
-- Migration Complete!
-- ============================================
```

---

## After Running

1. Go to **Table Editor** in Supabase
2. Verify you see 8 tables:
   - niches
   - sheets
   - sheet_fields
   - sheet_rows
   - sheet_row_values
   - google_sheets_connections
   - follow_ups
   - social_profiles

3. Update your `.env` file with your Supabase credentials
4. Restart your dev server: `npm run dev`
5. Open http://localhost:5173

Done! ✅

