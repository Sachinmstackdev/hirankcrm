-- Fix Business Name field: Change from enum to text type
-- Run this in your Supabase SQL Editor

UPDATE sheet_fields
SET 
  field_type = 'text',
  field_options = '{}'::jsonb
WHERE 
  field_name = 'businessName' 
  AND field_type = 'enum';

-- Also update the old 'platform' field if it exists
UPDATE sheet_fields
SET 
  field_type = 'text',
  field_options = '{}'::jsonb
WHERE 
  field_name = 'platform' 
  AND field_type = 'enum'
  AND sheet_id IN (
    SELECT id FROM sheets WHERE sheet_name = 'Leads'
  );

