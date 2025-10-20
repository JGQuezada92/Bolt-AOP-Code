/*
  # Add Division Leader Email to Divisions Table

  ## Overview
  Adds an email field for division leaders to enable better identification
  and communication.

  ## Changes
  - Add `leader_email` column to divisions table
  - Email is optional and stored as text

  ## Notes
  - Email validation should be handled at application level
  - This complements the existing leader_name field
*/

-- Add leader_email column to divisions table
ALTER TABLE divisions 
ADD COLUMN IF NOT EXISTS leader_email text DEFAULT '';
