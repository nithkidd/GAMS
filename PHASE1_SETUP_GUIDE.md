# Phase 1: Supabase Authentication Setup Guide

## ✅ What's Been Done

I've completed the following:

1. ✅ Installed `@supabase/supabase-js` package
2. ✅ Created `.env.local` file (you need to fill in your credentials)
3. ✅ Updated `.gitignore` to protect your environment variables
4. ✅ Created `src/lib/supabaseClient.js` - Supabase client configuration
5. ✅ Created `src/context/SupabaseAuthContext.jsx` - Real authentication provider
6. ✅ Updated `Login.jsx` to use Supabase authentication
7. ✅ Updated `Signup.jsx` to use Supabase authentication
8. ✅ Updated `ForgetPassword.jsx` to use Supabase password reset
9. ✅ Updated `App.jsx` to use SupabaseAuthProvider

---

## 🚀 What You Need to Do

### Step 1: Create a Supabase Project

1. **Go to [supabase.com](https://supabase.com)** and sign up/login
2. **Click "New Project"**
3. **Fill in project details:**
   - Project name: `coppseries` (or your preferred name)
   - Database password: **Save this securely!** You'll need it later
   - Region: Choose closest to your users (e.g., US West, Europe, Asia)
   - Pricing plan: Free tier is perfect to start

4. **Wait 2-3 minutes** for your project to be created

---

### Step 2: Get Your API Keys

1. **In your Supabase Dashboard**, go to:
   ```
   Settings → API
   ```

2. **Copy these values:**
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **Anon/Public Key**: `eyJhbGci...` (long string starting with eyJ)

---

### Step 3: Update Your Environment Variables

1. **Open `.env.local`** in your project root

2. **Replace the placeholder values:**
   ```env
   VITE_SUPABASE_URL=https://your-actual-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-actual-anon-key-here
   ```

3. **Important:** Don't commit this file! It's already in `.gitignore`

---

### Step 4: Set Up Database Tables

1. **In Supabase Dashboard**, go to:
   ```
   SQL Editor → New Query
   ```

2. **Run this SQL** to create the user profiles table:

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

3. **Click "Run"** to execute the SQL

---

### Step 5: Configure Email Settings (Optional but Recommended)

1. **Go to:** `Authentication → Email Templates`
2. **Customize email templates** for:
   - Confirm signup
   - Magic link
   - Change email
   - Reset password

3. **Go to:** `Authentication → URL Configuration`
4. **Set Site URL:** `http://localhost:5173` (for development)
5. **Add Redirect URLs:**
   ```
   http://localhost:5173/**
   https://your-production-domain.com/**
   ```

---

### Step 6: Test Your Setup

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Open:** `http://localhost:5173`

3. **Test Signup:**
   - Go to `/signup`
   - Create a new account
   - Check your email for confirmation (if email confirmation is enabled)
   - You should be automatically logged in after signup

4. **Test Login:**
   - Logout
   - Go to `/login`
   - Login with your credentials
   - You should be redirected to the homepage

5. **Test Password Reset:**
   - Go to `/forget-password`
   - Enter your email
   - Check your email for reset link

---

## 🔍 Verify Everything is Working

### Check 1: Supabase Client Connection
Open browser console (F12) and check for:
- ✅ No error messages about missing environment variables
- ❌ If you see "Missing Supabase environment variables!" → Check your `.env.local` file

### Check 2: User Created in Supabase
1. Go to: `Authentication → Users` in Supabase Dashboard
2. You should see your new user account listed

### Check 3: Profile Created
1. Go to: `Table Editor → user_profiles` in Supabase Dashboard
2. You should see a profile row with your user's ID

---

## 🐛 Troubleshooting

### Issue: "Missing Supabase environment variables"
**Solution:**
1. Make sure `.env.local` exists in your project root
2. Restart your dev server: `Ctrl+C` then `npm run dev`
3. Vite requires restart to pick up new environment variables

### Issue: "Invalid login credentials"
**Solution:**
1. Make sure you confirmed your email (check spam folder)
2. Check Supabase Dashboard → Authentication → Users to verify account exists
3. Try resetting password

### Issue: Email not sending
**Solution:**
1. Check Supabase Dashboard → Settings → Auth → SMTP Settings
2. For development, emails go to Supabase's built-in inbox
3. For production, configure your own SMTP provider

### Issue: "User already registered"
**Solution:**
- This is expected! Try logging in instead of signing up

---

## 📋 What's Next?

Once you've completed these steps and verified everything works:

1. ✅ **Phase 1 Complete!** You now have:
   - Real user authentication
   - Secure password reset
   - User profiles in database
   - Session persistence

2. **Next: Phase 2 - Product Catalog**
   - Move products from hardcoded data to database
   - Set up image storage
   - Create product management

3. **Next: Phase 3 - Cart Persistence**
   - Sync cart across devices
   - Save cart to database
   - Real-time cart updates

---

## 🆘 Need Help?

If you encounter any issues:
1. Check the error messages in browser console
2. Check Supabase Dashboard logs: `Logs → Postgres Logs`
3. Review this guide again
4. Let me know and I can help debug!

---

## 🎉 Success!

Once you can successfully:
- ✅ Sign up with a new account
- ✅ See the user in Supabase Dashboard
- ✅ Login and logout
- ✅ Reset password

You're ready for **Phase 2: Product Catalog**!
