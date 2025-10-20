/*
  # Allow Anonymous Access to Divisions

  ## Overview
  Temporarily allows anonymous users to access divisions table for development.
  This should be restricted in production to authenticated users only.

  ## Changes
  - Drop existing policies
  - Add policies that allow both authenticated and anonymous users
  - All users can view, insert, update, and delete divisions

  ## Security Note
  - This is for development purposes
  - In production, restrict to authenticated users only
  - RLS remains enabled
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Authenticated users can view divisions" ON divisions;
DROP POLICY IF EXISTS "Authenticated users can insert divisions" ON divisions;
DROP POLICY IF EXISTS "Authenticated users can update divisions" ON divisions;
DROP POLICY IF EXISTS "Authenticated users can delete divisions" ON divisions;

-- Create new policies allowing both authenticated and anon

-- Anyone can view divisions
CREATE POLICY "Anyone can view divisions"
  ON divisions FOR SELECT
  USING (true);

-- Anyone can insert divisions
CREATE POLICY "Anyone can insert divisions"
  ON divisions FOR INSERT
  WITH CHECK (true);

-- Anyone can update divisions
CREATE POLICY "Anyone can update divisions"
  ON divisions FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Anyone can delete divisions
CREATE POLICY "Anyone can delete divisions"
  ON divisions FOR DELETE
  USING (true);
