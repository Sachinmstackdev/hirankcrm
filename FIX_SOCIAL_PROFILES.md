# 🔧 Fix: Social Profiles Not Working

## Problem
The social profiles feature is showing an error because the database policies require authentication, but your app doesn't use authentication (matching the pattern of other tables).

## Quick Fix (2 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase project: https://app.supabase.com
2. Click **SQL Editor** in the left sidebar
3. Click **"New query"**

### Step 2: Run the Fix Script
1. Open the file `fix-social-profiles-policies.sql` in this project
2. Copy **ALL** the contents
3. Paste into SQL Editor
4. Click **Run** (or press Ctrl+Enter)
5. Wait for "Success. No rows returned"

### Step 3: Test
1. Go back to your CRM app (http://localhost:5173)
2. Edit a row in any sheet
3. Try adding a social profile
4. It should work now! ✅

---

## What This Fix Does

The fix updates the Row Level Security (RLS) policies for the `social_profiles` table to allow all operations, matching the pattern used by other tables like `niches`, `sheets`, etc.

**Before:** Policies required authentication (`TO authenticated`)  
**After:** Policies allow all operations (`USING (true) WITH CHECK (true)`)

---

## Alternative: Copy-Paste This SQL

If you prefer, copy and paste this directly:

```sql
-- Fix Social Profiles RLS Policies
DROP POLICY IF EXISTS "Users can view social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can create social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can update social profiles for their rows" ON social_profiles;
DROP POLICY IF EXISTS "Users can delete social profiles for their rows" ON social_profiles;

CREATE POLICY "Allow all operations on social_profiles"
  ON social_profiles FOR ALL
  USING (true)
  WITH CHECK (true);
```

---

**That's it! Your social profiles feature should work now.** 🎉

