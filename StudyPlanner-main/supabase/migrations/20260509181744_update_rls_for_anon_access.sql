/*
  # Update RLS policies for anon access

  Since we removed Supabase Auth, we need the anon role to access data.
  We'll create a helper function in public schema and use it in RLS policies.
  The client will pass user_id in the JWT sub claim via the anon key.

  1. Changes
    - Drop all existing policies referencing auth.uid()
    - Create helper function in public schema
    - New policies use the helper to check user_id
    - Drop profiles table and auth trigger (no longer needed)

  2. Security
    - Data is isolated per user_id via JWT sub claim
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

DROP POLICY IF EXISTS "Users can view own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can insert own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can update own subjects" ON subjects;
DROP POLICY IF EXISTS "Users can delete own subjects" ON subjects;

DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can insert own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;

DROP POLICY IF EXISTS "Users can view own exams" ON exams;
DROP POLICY IF EXISTS "Users can insert own exams" ON exams;
DROP POLICY IF EXISTS "Users can update own exams" ON exams;
DROP POLICY IF EXISTS "Users can delete own exams" ON exams;

DROP POLICY IF EXISTS "Users can view own study sessions" ON study_sessions;
DROP POLICY IF EXISTS "Users can insert own study sessions" ON study_sessions;
DROP POLICY IF EXISTS "Users can delete own study sessions" ON study_sessions;

-- Drop profiles table and trigger
DROP TABLE IF EXISTS profiles;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS public.handle_new_user();

-- Helper function to get user_id from JWT sub claim
CREATE OR REPLACE FUNCTION public.get_current_user_id() RETURNS text AS $$
  SELECT COALESCE(auth.jwt()->>'sub', '');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- Subjects policies
CREATE POLICY "Access subjects by user_id"
  ON subjects FOR SELECT
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

CREATE POLICY "Insert subjects by user_id"
  ON subjects FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Update subjects by user_id"
  ON subjects FOR UPDATE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id())
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Delete subjects by user_id"
  ON subjects FOR DELETE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

-- Tasks policies
CREATE POLICY "Access tasks by user_id"
  ON tasks FOR SELECT
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

CREATE POLICY "Insert tasks by user_id"
  ON tasks FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Update tasks by user_id"
  ON tasks FOR UPDATE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id())
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Delete tasks by user_id"
  ON tasks FOR DELETE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

-- Exams policies
CREATE POLICY "Access exams by user_id"
  ON exams FOR SELECT
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

CREATE POLICY "Insert exams by user_id"
  ON exams FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Update exams by user_id"
  ON exams FOR UPDATE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id())
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Delete exams by user_id"
  ON exams FOR DELETE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

-- Study sessions policies
CREATE POLICY "Access study sessions by user_id"
  ON study_sessions FOR SELECT
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());

CREATE POLICY "Insert study sessions by user_id"
  ON study_sessions FOR INSERT
  TO anon, authenticated
  WITH CHECK (user_id::text = public.get_current_user_id());

CREATE POLICY "Delete study sessions by user_id"
  ON study_sessions FOR DELETE
  TO anon, authenticated
  USING (user_id::text = public.get_current_user_id());
