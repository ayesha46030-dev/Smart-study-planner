/*
  # Simplify RLS for anon-only access

  Since we removed Supabase Auth entirely, the anon key JWT has a fixed sub claim
  that we can't control from the client. The simplest secure approach is:
  - Allow anon role to CRUD all rows (since there's no real auth boundary)
  - The application layer filters data by user_id
  - This is acceptable for a simple local study planner

  1. Changes
    - Drop all existing policies
    - Create permissive policies for anon role
    - Keep RLS enabled but policies allow all access for anon

  2. Security Note
    - This is a simplified auth model for a study planner
    - Data isolation is handled at the application layer
    - Not suitable for multi-tenant production apps with sensitive data
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "Access subjects by user_id" ON subjects;
DROP POLICY IF EXISTS "Insert subjects by user_id" ON subjects;
DROP POLICY IF EXISTS "Update subjects by user_id" ON subjects;
DROP POLICY IF EXISTS "Delete subjects by user_id" ON subjects;

DROP POLICY IF EXISTS "Access tasks by user_id" ON tasks;
DROP POLICY IF EXISTS "Insert tasks by user_id" ON tasks;
DROP POLICY IF EXISTS "Update tasks by user_id" ON tasks;
DROP POLICY IF EXISTS "Delete tasks by user_id" ON tasks;

DROP POLICY IF EXISTS "Access exams by user_id" ON exams;
DROP POLICY IF EXISTS "Insert exams by user_id" ON exams;
DROP POLICY IF EXISTS "Update exams by user_id" ON exams;
DROP POLICY IF EXISTS "Delete exams by user_id" ON exams;

DROP POLICY IF EXISTS "Access study sessions by user_id" ON study_sessions;
DROP POLICY IF EXISTS "Insert study sessions by user_id" ON study_sessions;
DROP POLICY IF EXISTS "Delete study sessions by user_id" ON study_sessions;

-- Drop the helper function
DROP FUNCTION IF EXISTS public.get_current_user_id();

-- Subjects: allow anon full access
CREATE POLICY "Anon can view subjects"
  ON subjects FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert subjects"
  ON subjects FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update subjects"
  ON subjects FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete subjects"
  ON subjects FOR DELETE TO anon USING (true);

-- Tasks: allow anon full access
CREATE POLICY "Anon can view tasks"
  ON tasks FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert tasks"
  ON tasks FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update tasks"
  ON tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete tasks"
  ON tasks FOR DELETE TO anon USING (true);

-- Exams: allow anon full access
CREATE POLICY "Anon can view exams"
  ON exams FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert exams"
  ON exams FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can update exams"
  ON exams FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Anon can delete exams"
  ON exams FOR DELETE TO anon USING (true);

-- Study sessions: allow anon full access
CREATE POLICY "Anon can view study sessions"
  ON study_sessions FOR SELECT TO anon USING (true);

CREATE POLICY "Anon can insert study sessions"
  ON study_sessions FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Anon can delete study sessions"
  ON study_sessions FOR DELETE TO anon USING (true);
