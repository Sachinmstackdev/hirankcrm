# HiRank CRM Setup Guide

## ✅ Step 1: Supabase Credentials (COMPLETED)
Your Supabase credentials have been added to `.env`:
- ✅ VITE_SUPABASE_URL configured
- ✅ VITE_SUPABASE_ANON_KEY configured

## 📋 Step 2: Run Database Migrations

You need to run the database migrations on your Supabase project to create all the required tables.

### Option A: Using Supabase Dashboard (Recommended - EASIEST)

1. Go to your Supabase project: https://app.supabase.com/project/elrrceyihwiflqzydkiu
2. Navigate to **SQL Editor** in the left sidebar
3. Open the file `run-all-migrations.sql` in this project
4. Copy the **entire contents** of `run-all-migrations.sql`
5. Paste it into the SQL Editor
6. Click **Run** (or press Ctrl+Enter)
7. Wait for "Success. No rows returned" message

That's it! All migrations will run in the correct order automatically.

### Option B: Using Supabase CLI

If you have Supabase CLI installed:

```bash
# Link to your project
supabase link --project-ref elrrceyihwiflqzydkiu

# Run migrations
supabase db push
```

## 🚀 Step 3: Start the Development Server

The dev server should already be running! If not, run:

```bash
npm run dev
```

The app will be available at: **http://localhost:5173**

## ✨ Step 4: Verify Everything Works

1. Open http://localhost:5173 in your browser
2. You should see the HiRank CRM welcome screen
3. Click "Create Niche" or use the sidebar to create your first niche
4. The system will automatically create 5 default sheets:
   - Leads
   - Outreach
   - Call Notes
   - Scripts
   - Clients

## 🔧 Troubleshooting

### If you see "Missing Supabase environment variables" error:
- Check that `.env` file exists and has correct values
- Restart the dev server after updating `.env`

### If you see database errors:
- Make sure all migrations have been run
- Check the Supabase dashboard for any error messages
- Verify RLS policies are enabled

### If tables don't appear:
- Run migrations in the correct order (oldest to newest)
- Check Supabase logs for any errors

## 📝 Next Steps

Once everything is set up:
1. Create your first niche (e.g., "Real Estate", "SaaS", etc.)
2. Customize sheets and fields as needed
3. Start adding data to your CRM!

## 🎯 Features Available

- ✅ Dynamic niche creation
- ✅ Unlimited custom sheets per niche
- ✅ Unlimited custom fields per sheet
- ✅ Follow-up tracking with calendar
- ✅ Social profiles management
- ✅ Google Sheets integration (optional)
- ✅ CSV export
- ✅ Full CRUD operations

