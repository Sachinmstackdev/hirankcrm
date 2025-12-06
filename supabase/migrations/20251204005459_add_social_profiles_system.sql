/*
  # Add Social Profiles System

  1. New Tables
    - `social_profiles`
      - `id` (uuid, primary key)
      - `row_id` (uuid, foreign key to sheet_rows)
      - `platform` (text, type of social platform)
      - `profile_link` (text, URL to the profile)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `social_profiles` table
    - Add policy for authenticated users to view/manage social profiles linked to their sheet rows

  3. Important Notes
    - Allows multiple social profiles per row/client
    - Supported platforms: website, google-my-business, instagram, facebook, twitter, linkedin, tiktok, youtube, whatsapp, email
    - Each platform can have multiple profiles (e.g., multiple Instagram accounts)
    - Foreign key cascade delete ensures cleanup when rows are deleted
*/

CREATE TABLE IF NOT EXISTS social_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  row_id uuid NOT NULL REFERENCES sheet_rows(id) ON DELETE CASCADE,
  platform text NOT NULL,
  profile_link text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE social_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view social profiles for their rows"
  ON social_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sheet_rows sr
      JOIN sheets s ON sr.sheet_id = s.id
      JOIN niches n ON s.niche_id = n.id
      WHERE sr.id = social_profiles.row_id
    )
  );

CREATE POLICY "Users can create social profiles for their rows"
  ON social_profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sheet_rows sr
      JOIN sheets s ON sr.sheet_id = s.id
      JOIN niches n ON s.niche_id = n.id
      WHERE sr.id = social_profiles.row_id
    )
  );

CREATE POLICY "Users can update social profiles for their rows"
  ON social_profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sheet_rows sr
      JOIN sheets s ON sr.sheet_id = s.id
      JOIN niches n ON s.niche_id = n.id
      WHERE sr.id = social_profiles.row_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sheet_rows sr
      JOIN sheets s ON sr.sheet_id = s.id
      JOIN niches n ON s.niche_id = n.id
      WHERE sr.id = social_profiles.row_id
    )
  );

CREATE POLICY "Users can delete social profiles for their rows"
  ON social_profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sheet_rows sr
      JOIN sheets s ON sr.sheet_id = s.id
      JOIN niches n ON s.niche_id = n.id
      WHERE sr.id = social_profiles.row_id
    )
  );

CREATE INDEX IF NOT EXISTS idx_social_profiles_row_id ON social_profiles(row_id);
CREATE INDEX IF NOT EXISTS idx_social_profiles_platform ON social_profiles(platform);
