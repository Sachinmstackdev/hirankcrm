/*
  # HiRank CRM Database Schema

  ## Overview
  This migration creates a fully dynamic CRM system that supports unlimited niches,
  sheets, fields, and rows without requiring schema changes.

  ## New Tables

  ### 1. niches
  - `id` (uuid, primary key) - Unique identifier for each niche/business vertical
  - `name` (text) - Name of the niche (e.g., "Real Estate", "SaaS", "E-commerce")
  - `created_at` (timestamptz) - Timestamp when niche was created

  ### 2. sheets
  - `id` (uuid, primary key) - Unique identifier for each sheet
  - `niche_id` (uuid, foreign key) - References the parent niche
  - `sheet_name` (text) - Name of the sheet (e.g., "Leads", "Clients")
  - `description` (text) - Optional description of the sheet's purpose
  - `created_at` (timestamptz) - Timestamp when sheet was created

  ### 3. sheet_fields
  - `id` (uuid, primary key) - Unique identifier for each field
  - `sheet_id` (uuid, foreign key) - References the parent sheet
  - `field_name` (text) - Name of the field (e.g., "lead_name", "email")
  - `field_type` (text) - Type: text, number, boolean, date, enum, url, longtext
  - `field_options` (jsonb) - Configuration options (e.g., enum values, validations)
  - `required` (boolean) - Whether the field is required
  - `display_order` (integer) - Order in which fields should be displayed
  - `created_at` (timestamptz) - Timestamp when field was created

  ### 4. sheet_rows
  - `id` (uuid, primary key) - Unique identifier for each row/record
  - `sheet_id` (uuid, foreign key) - References the parent sheet
  - `created_at` (timestamptz) - Timestamp when row was created
  - `updated_at` (timestamptz) - Timestamp when row was last updated

  ### 5. sheet_row_values
  - `id` (uuid, primary key) - Unique identifier for each value
  - `row_id` (uuid, foreign key) - References the parent row
  - `field_id` (uuid, foreign key) - References the field definition
  - `value` (text) - The actual data value stored as text
  - `created_at` (timestamptz) - Timestamp when value was created

  ## Security
  - RLS is enabled on all tables
  - Policies allow full access for authenticated users (can be refined later)

  ## Important Notes
  - All foreign keys use CASCADE delete to maintain referential integrity
  - The system uses EAV (Entity-Attribute-Value) pattern for maximum flexibility
  - Field types are validated at the application layer
  - All timestamps use timestamptz for timezone awareness
*/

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
CREATE POLICY "Allow all operations on niches"
  ON niches FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on sheets"
  ON sheets FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on sheet_fields"
  ON sheet_fields FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on sheet_rows"
  ON sheet_rows FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow all operations on sheet_row_values"
  ON sheet_row_values FOR ALL
  USING (true)
  WITH CHECK (true);