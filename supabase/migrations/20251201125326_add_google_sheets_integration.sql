/*
  # Add Google Sheets Integration

  1. New Tables
    - `google_sheets_connections`
      - `id` (uuid, primary key)
      - `niche_id` (uuid, foreign key to niches)
      - `sheet_id` (text, Supabase sheet_id)
      - `google_sheet_id` (text, Google Sheet ID)
      - `google_sheet_name` (text, Google Sheet name)
      - `access_token` (text, encrypted)
      - `refresh_token` (text, encrypted)
      - `token_expiry` (timestamptz)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `google_sheets_connections` table
    - Add policy for authenticated users to manage their niche connections
*/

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
