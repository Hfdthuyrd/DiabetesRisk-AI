# Supabase Setup Guide

## Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up / Login
3. Click "New Project"
4. Fill in:
   - Project Name: `diabetes-risk-assessment`
   - Database Password: (save this securely)
   - Region: Choose closest to your users
5. Wait for project to be created (~2 minutes)

## Step 2: Get API Keys

1. Go to Project Settings → API
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key

3. Create `.env` file in project root:

```env
REACT_APP_SUPABASE_URL=https://xxxxx.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key_here
```

## Step 3: Run Database Schema

1. Go to SQL Editor in Supabase Dashboard
2. Click "New Query"
3. Copy the entire contents of `database/schema.sql`
4. Paste and click "Run"

This creates all tables:
- users
- assessments
- results
- articles
- notifications
- chat_history
- doctor_notes

## Step 4: Setup Row Level Security (RLS)

Run this in SQL Editor:

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_notes ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  USING (auth.uid() = id);

-- Assessments policies
CREATE POLICY "Users can view own assessments"
  ON assessments FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own assessments"
  ON assessments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Results policies
CREATE POLICY "Users can view own results"
  ON results FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own results"
  ON results FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Articles policies (public read)
CREATE POLICY "Anyone can read published articles"
  ON articles FOR SELECT
  USING (published = true);

-- Notifications policies
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (auth.uid() = user_id);

-- Chat history policies
CREATE POLICY "Users can view own chat history"
  ON chat_history FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own chat messages"
  ON chat_history FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admin/Doctor policies
CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );

CREATE POLICY "Admins can view all assessments"
  ON assessments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );

CREATE POLICY "Admins can view all results"
  ON results FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );

CREATE POLICY "Admins can manage articles"
  ON articles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );

CREATE POLICY "Doctors can view doctor notes"
  ON doctor_notes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );

CREATE POLICY "Doctors can create doctor notes"
  ON doctor_notes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid() AND role IN ('admin', 'doctor')
    )
  );
```

## Step 5: Enable Authentication

1. Go to Authentication → Providers
2. Enable:
   - **Email** (already enabled)
   - **Google** (optional):
     - Get OAuth credentials from Google Cloud Console
     - Add to Supabase

## Step 6: Setup Storage (Optional - for profile images)

1. Go to Storage
2. Create new bucket: `avatars`
3. Make it public
4. Set policies:

```sql
-- Allow users to upload their own avatar
CREATE POLICY "Users can upload own avatar"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Allow users to update own avatar
CREATE POLICY "Users can update own avatar"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Public read access
CREATE POLICY "Anyone can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');
```

## Step 7: Insert Sample Data (Optional)

Run `database/seeds/sample_data.sql` in SQL Editor to create:
- Sample admin account
- Sample user accounts
- Test assessments
- Sample articles

**Note**: You'll need to hash passwords properly. Use this function:

```sql
-- Create admin user with password
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@diabetes.com',
  crypt('admin123', gen_salt('bf')),
  now(),
  now(),
  now()
);

-- Then add to users table
INSERT INTO users (id, email, full_name, role)
SELECT id, email, 'Admin User', 'admin'
FROM auth.users
WHERE email = 'admin@diabetes.com';
```

## Step 8: Test Connection

In your React app:

```javascript
import { supabase } from './lib/supabase';

// Test connection
const testConnection = async () => {
  const { data, error } = await supabase.from('users').select('count');
  console.log('Connection test:', data, error);
};
```

## Step 9: Database Triggers (Auto-create user profile)

```sql
-- Function to create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, role)
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', new.email),
    'user'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

## ✅ Verification Checklist

- [ ] Project created
- [ ] API keys copied to `.env`
- [ ] Database schema executed
- [ ] RLS policies created
- [ ] Email authentication enabled
- [ ] Storage bucket created (optional)
- [ ] Sample data inserted (optional)
- [ ] Auto-create user trigger added
- [ ] Connection tested

## 🔧 Troubleshooting

### "relation does not exist" error
- Make sure you ran the entire `schema.sql` file
- Check SQL Editor for error messages

### "row level security policy violation"
- Run all RLS policies
- Check if user is authenticated
- Verify user role in database

### Authentication not working
- Check `.env` variables are correct
- Restart development server after changing `.env`
- Check Supabase auth logs

### Can't insert data
- Verify RLS policies
- Check if table constraints are met
- Look at browser console for errors

## 📞 Support

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- Check SQL logs in Supabase Dashboard

---

**Next**: Run `npm install` and `npm run dev` to start development!
