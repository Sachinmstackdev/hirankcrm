-- Fix Social Profiles RLS Policies
-- This script updates the social_profiles policies to allow all operations
-- (matching the pattern used by other tables like niches, sheets, etc.)
-- Run this in your Supabase SQL Editor

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can create social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can update social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can delete social profiles for their rows" ON social_profiles;

-- Create new policies that allow all operations (matching other tables)
CREATE POLICY "Allow all operations on social_profiles"
  ON social_profiles FOR ALL
  USING (true)
  WITH CHECK (true);

-- Verify the fix
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'social_profiles';

