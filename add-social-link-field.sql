-- Add socialLink field to existing Leads sheets
-- Run this in your Supabase SQL Editor

-- Insert socialLink field for all Leads sheets that don't have it
INSERT INTO sheet_fields (sheet_id, field_name, field_type, required, display_order, field_options)
SELECT 
  s.id,
  'socialLink',
  'url',
  false,
  3,
  '{}'::jsonb
FROM sheets s
WHERE s.sheet_name = 'Leads'
  AND NOT EXISTS (
    SELECT 1 
    FROM sheet_fields sf 
    WHERE sf.sheet_id = s.id 
    AND sf.field_name = 'socialLink'
  );

