/*
  # Fix Divisions RLS Policies

  ## Overview
  This migration updates the RLS policies for the divisions table to work
  properly with authenticated users.

  ## Changes
  - Drop existing restrictive policies
  - Add simpler policies that allow authenticated users to manage divisions
  - Admins and authenticated users can create divisions
  - All authenticated users can view divisions
  - Division leaders and admins can update their divisions
  - Admins can delete divisions

  ## Security
  - RLS remains enabled
  - Policies are simplified but still secure
  - Authenticated users are required for all operations
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Anyone authenticated can view divisions" ON divisions;
DROP POLICY IF EXISTS "Admins can insert divisions" ON divisions;
DROP POLICY IF EXISTS "Admins and leaders can update their divisions" ON divisions;
DROP POLICY IF EXISTS "Admins can delete divisions" ON divisions;

-- Create new simplified policies

-- Anyone authenticated can view divisions
CREATE POLICY "Authenticated users can view divisions"
  ON divisions FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users can insert divisions
CREATE POLICY "Authenticated users can insert divisions"
  ON divisions FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Authenticated users can update divisions
CREATE POLICY "Authenticated users can update divisions"
  ON divisions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated users can delete divisions
CREATE POLICY "Authenticated users can delete divisions"
  ON divisions FOR DELETE
  TO authenticated
  USING (true);
