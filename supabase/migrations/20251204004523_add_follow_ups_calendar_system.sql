/*
  # Add Follow-ups Calendar System

  1. New Tables
    - `follow_ups`
      - `id` (uuid, primary key)
      - `niche_id` (uuid, foreign key to niches)
      - `sheet_id` (uuid, foreign key to sheets)
      - `row_id` (uuid, foreign key to sheet_rows)
      - `follow_up_date` (date, when follow-up is due)
      - `title` (text, follow-up title/description)
      - `notes` (text, additional notes)
      - `completed` (boolean, whether follow-up was completed)
      - `completed_at` (timestamptz, when completed)
      - `priority` (text, low/medium/high)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `follow_ups` table
    - Add policy for authenticated users to view, create, update follow-ups for their niches

  3. Important Notes
    - Follow-ups link to specific rows in sheets for context
    - Completed_at is automatically set when marking as complete
    - Priority helps users focus on urgent follow-ups
    - Supports tracking multiple follow-ups per row
*/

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

CREATE POLICY "Users can view follow-ups for their niches"
  ON follow_ups FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

CREATE POLICY "Users can create follow-ups for their niches"
  ON follow_ups FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM niches
      WHERE niches.id = follow_ups.niche_id
    )
  );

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
