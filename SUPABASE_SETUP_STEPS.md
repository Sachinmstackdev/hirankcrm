# 📋 Step-by-Step Guide: Connect HiRank CRM to Your New Supabase Project

Follow these steps to set up your CRM with a new Supabase project.

## Step 1: Create/Get Your Supabase Project

1. Go to https://app.supabase.com
2. Sign in or create an account
3. Click **"New Project"** (or select an existing project)
4. Fill in:
   - **Name**: Your project name (e.g., "HiRank CRM")
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to you
   - Click **"Create new project"**
5. Wait 2-3 minutes for project to be ready

## Step 2: Get Your Supabase Credentials

1. In your Supabase project dashboard, click **Settings** (gear icon) in left sidebar
2. Click **API** under Project Settings
3. You'll see two important values:
   - **Project URL** (looks like: `https://xxxxx.supabase.co`)
   - **anon public** key (long JWT token starting with `eyJ...`)

4. Copy both values - you'll need them in Step 3

## Step 3: Add Credentials to Your Project

1. Open the file `.env` in your project folder (`c:\Desktop\hirankcrm\.env`)
2. Replace the placeholder values with your actual credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

**Example:**
```env
VITE_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTY0NTk4NzY1MCwiZXhwIjoxOTYxNTYzNjUwfQ.example_key_here
```

3. **Save** the `.env` file

## Step 4: Run Database Migrations (SQL)

This creates all the tables your CRM needs.

### Option A: Using Supabase SQL Editor (Recommended)

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar
2. Click **"New query"** button
3. Open the file `run-all-migrations.sql` from your project folder (`c:\Desktop\hirankcrm\run-all-migrations.sql`)
4. **Copy ALL the contents** of `run-all-migrations.sql`:
   - Press `Ctrl+A` to select all
   - Press `Ctrl+C` to copy
5. **Paste** into the SQL Editor in Supabase
6. Click **"Run"** button (or press `Ctrl+Enter`)
7. Wait for the message: **"Success. No rows returned"** ✅

### Option B: Run Migrations One by One

If you prefer to run them separately:

1. Go to **SQL Editor** in Supabase
2. Run these files **in order**:
   - `supabase/migrations/20251117014821_create_hirank_crm_schema.sql`
   - `supabase/migrations/20251201125326_add_google_sheets_integration.sql`
   - `supabase/migrations/20251204004523_add_follow_ups_calendar_system.sql`
   - `supabase/migrations/20251204005459_add_social_profiles_system.sql`

## Step 5: Verify Tables Were Created

1. In Supabase dashboard, click **Table Editor** in left sidebar
2. You should see these tables:
   - ✅ `niches`
   - ✅ `sheets`
   - ✅ `sheet_fields`
   - ✅ `sheet_rows`
   - ✅ `sheet_row_values`
   - ✅ `google_sheets_connections`
   - ✅ `follow_ups`
   - ✅ `social_profiles`

If you see all 8 tables, migrations were successful! 🎉

## Step 6: Restart Development Server

1. Go back to your terminal/command prompt
2. Stop the current server (press `Ctrl+C` if it's running)
3. Start it again:
   ```bash
   npm run dev
   ```

## Step 7: Test Your CRM

1. Open your browser: **http://localhost:5173**
2. You should see the HiRank CRM welcome screen
3. Try creating your first niche:
   - Click "Create Niche" or use the sidebar
   - Enter a name (e.g., "Real Estate", "SaaS", "E-commerce")
   - Click Create
4. The system will automatically create 5 default sheets:
   - Leads
   - Outreach
   - Call Notes
   - Scripts
   - Clients

## ✅ Success Checklist

- [ ] Supabase project created
- [ ] Credentials added to `.env` file
- [ ] Migrations run successfully
- [ ] All 8 tables visible in Table Editor
- [ ] Dev server restarted
- [ ] App opens at http://localhost:5173
- [ ] Can create a niche successfully

## 🐛 Troubleshooting

### Error: "Missing Supabase environment variables"
- Check that `.env` file exists and has correct values
- Make sure there are no extra spaces or quotes
- Restart the dev server after updating `.env`

### Error: "relation does not exist" or "table not found"
- Migrations didn't run successfully
- Go back to Step 4 and run migrations again
- Check SQL Editor for any error messages

### Error: "permission denied" or RLS errors
- The migrations include RLS policies
- Make sure you ran the complete `run-all-migrations.sql` file
- Check that policies were created in Supabase dashboard → Authentication → Policies

### Tables not showing up
- Refresh the Table Editor page
- Check SQL Editor logs for errors
- Make sure you ran migrations in the correct order

## 📞 Need Help?

- Check browser console (F12) for detailed error messages
- Check Supabase dashboard → Logs for database errors
- Verify your `.env` file has correct credentials

---

**You're all set! Your CRM is now connected to your Supabase project! 🚀**

