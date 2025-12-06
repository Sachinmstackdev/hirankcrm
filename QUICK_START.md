# 🚀 Quick Start - HiRank CRM

## ✅ What's Already Done

1. ✅ Supabase credentials configured in `.env`
2. ✅ Dependencies installed
3. ✅ Development server running on **http://localhost:5173**

## ⚡ Next Step: Run Database Migrations

**IMPORTANT:** You need to run the database migrations before the app will work!

### Quick Steps:

1. **Open Supabase Dashboard:**
   - Go to: https://app.supabase.com/project/elrrceyihwiflqzydkiu
   - Click **SQL Editor** in the left sidebar

2. **Run Migrations:**
   - Open the file `run-all-migrations.sql` in this project folder
   - Copy **ALL** the contents (Ctrl+A, Ctrl+C)
   - Paste into the SQL Editor
   - Click **Run** button (or press Ctrl+Enter)
   - Wait for "Success. No rows returned" message

3. **Verify:**
   - Go back to **Table Editor** in Supabase
   - You should see these tables:
     - `niches`
     - `sheets`
     - `sheet_fields`
     - `sheet_rows`
     - `sheet_row_values`
     - `google_sheets_connections`
     - `follow_ups`
     - `social_profiles`

## 🎯 Start Using Your CRM

1. Open your browser: **http://localhost:5173**
2. You'll see the HiRank CRM welcome screen
3. Create your first niche (e.g., "Real Estate", "SaaS", "E-commerce")
4. The system automatically creates 5 default sheets:
   - Leads
   - Outreach
   - Call Notes
   - Scripts
   - Clients

## 📝 Need Help?

- See `SETUP_GUIDE.md` for detailed instructions
- Check browser console (F12) for any errors
- Verify migrations ran successfully in Supabase dashboard

---

**Your CRM is ready! Just run the migrations and start managing your agency business! 🎉**

