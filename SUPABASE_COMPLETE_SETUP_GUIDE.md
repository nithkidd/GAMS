# 🚀 Complete Supabase Setup Guide - Step by Step

This guide will walk you through setting up Supabase for your COPPSERIES e-commerce platform.

---

## 📋 Table of Contents
1. [Create Supabase Account & Project](#step-1-create-supabase-account--project)
2. [Get Your API Keys](#step-2-get-your-api-keys)
3. [Update Environment Variables](#step-3-update-environment-variables)
4. [Create Database Tables](#step-4-create-database-tables)
5. [Add Sample Data](#step-5-add-sample-data)
6. [Test Everything](#step-6-test-everything)
7. [Next Steps](#step-7-next-steps)

---

## Step 1: Create Supabase Account & Project

### 1.1 Sign Up for Supabase

1. **Go to:** https://supabase.com
2. **Click:** "Start your project" or "Sign in"
3. **Sign up with:**
   - GitHub account (recommended - fastest)
   - OR Email/Password

### 1.2 Create Your First Project

1. **Click:** "New Project" (green button)
2. **Fill in the form:**
   ```
   Organization: [Select or create new]
   Project Name: coppseries
   Database Password: [Generate a strong password - SAVE THIS!]
   Region: [Choose closest to you]
     - US West (Oregon) - for USA West Coast
     - US East (North Virginia) - for USA East Coast
     - Europe (Frankfurt) - for Europe
     - Asia Pacific (Singapore) - for Asia
   ```
3. **Click:** "Create new project"
4. **Wait 2-3 minutes** for project to be provisioned

**⚠️ IMPORTANT:** Save your database password somewhere safe! You'll need it if you ever want to connect directly to the database.

---

## Step 2: Get Your API Keys

### 2.1 Navigate to Settings

1. In your Supabase project, click the **⚙️ Settings** icon (bottom left)
2. Click **"API"** in the sidebar

### 2.2 Copy Your Keys

You'll see two important values:

**1. Project URL**
```
URL: https://xxxxxxxxxxxxx.supabase.co
```
Copy this entire URL

**2. Anon/Public Key** (under "Project API keys")
```
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey...
```
This is a LONG string - make sure you copy ALL of it

**⚠️ DO NOT copy the "service_role" key** - that one is secret and should never be used in your frontend!

---

## Step 3: Update Environment Variables

### 3.1 Open Your .env.local File

Open: `C:\Users\ASUS\Desktop\GAMS\.env.local`

### 3.2 Replace the Placeholder Values

Change from:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

To (with YOUR actual values):
```env
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.ey...
```

### 3.3 Save the File

**IMPORTANT:** After saving, you MUST restart your dev server:
```bash
# Press Ctrl+C to stop the server
# Then start it again:
npm run dev
```

---

## Step 4: Create Database Tables

Now we'll create the database structure for your app.

### 4.1 Open SQL Editor

1. In Supabase Dashboard, click **🔧 SQL Editor** (left sidebar)
2. Click **"New Query"** (top right)

### 4.2 Run User Profiles Migration

**Copy and paste this SQL** into the editor:

```sql
-- Create user profiles table
CREATE TABLE user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON user_profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Create trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, first_name, last_name)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'first_name',
    new.raw_user_meta_data->>'last_name'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

**Click:** "Run" (bottom right) or press `Ctrl+Enter`

You should see: ✅ "Success. No rows returned"

### 4.3 Run Products Tables Migration

**Click:** "New Query" again

**Open the file:** `supabase_migrations/01_create_products_tables.sql`

**Copy ALL the content** and paste it into the SQL editor

**Click:** "Run"

You should see: ✅ "Success. No rows returned"

---

## Step 5: Add Sample Data

### 5.1 Seed Initial Categories & Products

**Click:** "New Query" again

**Open the file:** `supabase_migrations/02_seed_initial_data.sql`

**Copy ALL the content** and paste it into the SQL editor

**Click:** "Run"

You should see messages about inserted rows!

### 5.2 Verify Data Was Inserted

**Navigate to:** **📊 Table Editor** (left sidebar)

You should see these tables:
- ✅ `categories` (6 rows)
- ✅ `subcategories` (~20 rows)
- ✅ `products` (7 sample products)
- ✅ `user_profiles` (empty - will populate when users sign up)

**Click on each table** to view the data!

---

## Step 6: Test Everything

### 6.1 Test User Signup

1. **Start your dev server** (if not already running):
   ```bash
   npm run dev
   ```

2. **Open:** http://localhost:5173

3. **Go to:** `/signup`

4. **Create a test account:**
   - First Name: Test
   - Last Name: User
   - Email: test@example.com (use a real email if you want to test email confirmation)
   - Password: TestPassword123!
   - Confirm Password: TestPassword123!

5. **Click:** "Sign up"

6. **Check Supabase Dashboard:**
   - Go to: **👤 Authentication → Users**
   - You should see your new user!
   - Go to: **📊 Table Editor → user_profiles**
   - You should see a profile for your user!

### 6.2 Test Login

1. **Logout** from your app
2. **Go to:** `/login`
3. **Login with:**
   - Email: test@example.com
   - Password: TestPassword123!
4. **You should be redirected to the homepage** and see your user menu in navbar!

### 6.3 Test Password Reset

1. **Logout**
2. **Go to:** `/forget-password`
3. **Enter your email**
4. **Check your email** for the reset link
   - For development, emails go to your inbox
   - Check spam folder if you don't see it

---

## Step 7: Next Steps

### 7.1 Configure Email Settings (Optional but Recommended)

1. **Go to:** **⚙️ Settings → Authentication → Email Templates**
2. **Customize these templates:**
   - Confirm signup
   - Invite user
   - Magic Link
   - Change Email Address
   - Reset Password

3. **Go to:** **⚙️ Settings → Authentication → URL Configuration**
4. **Set:**
   - Site URL: `http://localhost:5173` (for development)
   - Redirect URLs:
     ```
     http://localhost:5173/**
     ```

### 7.2 Add More Products

You have 3 options:

**Option 1: Use Supabase Dashboard (Easiest for now)**
1. Go to: **📊 Table Editor → products**
2. Click: "Insert → Insert row"
3. Fill in the form manually

**Option 2: Use SQL to Bulk Insert**
1. Create a new SQL file with more products
2. Run it in SQL Editor

**Option 3: Build an Admin Panel (Later)**
- We'll create a React admin panel in Phase 6
- You'll be able to add/edit products from your app

---

## ✅ Verification Checklist

Make sure you've completed:

- [ ] Created Supabase account
- [ ] Created new project
- [ ] Copied API keys to `.env.local`
- [ ] Restarted dev server after updating `.env.local`
- [ ] Run user_profiles migration
- [ ] Run products tables migration (01_create_products_tables.sql)
- [ ] Run seed data migration (02_seed_initial_data.sql)
- [ ] Verified tables exist in Table Editor
- [ ] Successfully signed up a test user
- [ ] Successfully logged in
- [ ] User appears in Authentication → Users
- [ ] User profile created in user_profiles table

---

## 🎉 Success!

If you've completed all the steps above, you now have:

✅ **Real User Authentication** - Users can sign up, login, and reset passwords
✅ **User Profiles** - Automatically created when users sign up
✅ **Product Database** - Categories, subcategories, and products
✅ **Sample Data** - 6 categories, ~20 subcategories, 7 products

---

## 🆘 Troubleshooting

### Issue: "Missing Supabase environment variables"

**Solution:**
1. Check `.env.local` file exists and has the correct keys
2. Make sure there are NO spaces around the `=` sign
3. Restart your dev server: `Ctrl+C` then `npm run dev`

### Issue: "Invalid login credentials"

**Solution:**
1. Make sure you confirmed your email (check spam)
2. Try resetting your password
3. Check Supabase Dashboard → Authentication → Users to verify account exists

### Issue: SQL migration fails

**Solution:**
1. Make sure you're running migrations in order
2. Check for error messages in the SQL editor
3. You can always drop tables and start over:
   ```sql
   DROP TABLE IF EXISTS products CASCADE;
   DROP TABLE IF EXISTS subcategories CASCADE;
   DROP TABLE IF EXISTS categories CASCADE;
   DROP TABLE IF EXISTS user_profiles CASCADE;
   ```
   Then run the migrations again

### Issue: Products not showing in app

**Solution:**
- We haven't connected the frontend to fetch products from Supabase yet
- That's coming in **Phase 2: Product Catalog**
- For now, just verify the data exists in Supabase Table Editor

---

## 📚 What's Next?

Now that you have Supabase set up with authentication and products, you're ready for:

**Phase 2: Product Catalog**
- Fetch products from Supabase instead of hardcoded data
- Display real products on your homepage
- Search and filter products
- Set up image storage

Would you like to proceed to Phase 2? Let me know! 🚀
