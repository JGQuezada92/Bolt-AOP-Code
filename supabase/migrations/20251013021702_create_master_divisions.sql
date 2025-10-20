/*
  # Create Master Divisions Management

  ## Overview
  This migration creates a master divisions management system where administrators
  can create divisions, assign division leaders, and track AOP progress per division.

  ## New Tables
  
  ### `divisions`
  - `id` (uuid, primary key) - Division identifier
  - `name` (text, unique, not null) - Division name
  - `leader_id` (uuid, foreign key) - Reference to user who leads the division
  - `leader_name` (text) - Name of division leader for display
  - `status` (text) - Current status: 'not_started', 'in_progress', 'submitted', 'approved'
  - `progress_percentage` (integer) - Calculated progress 0-100
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `division_aop_submissions`
  - Links divisions to their AOP submissions
  - Tracks which AOP belongs to which division

  ## Security
  - RLS enabled on all tables
  - Admins can manage all divisions
  - Division leaders can view and edit their own division
  - Regular users can view divisions

  ## Notes
  - Division names must be unique
  - Status tracking for workflow management
  - Progress is calculated from tab completions
*/

-- Create divisions master table
CREATE TABLE IF NOT EXISTS divisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  leader_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  leader_name text DEFAULT '',
  status text DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'submitted', 'approved')),
  progress_percentage integer DEFAULT 0 CHECK (progress_percentage >= 0 AND progress_percentage <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_divisions_leader_id ON divisions(leader_id);
CREATE INDEX IF NOT EXISTS idx_divisions_status ON divisions(status);

-- Link aop_submissions to divisions
ALTER TABLE aop_submissions 
ADD COLUMN IF NOT EXISTS division_id uuid REFERENCES divisions(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_aop_submissions_division_id ON aop_submissions(division_id);

-- Enable Row Level Security
ALTER TABLE divisions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for divisions
CREATE POLICY "Anyone authenticated can view divisions"
  ON divisions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can insert divisions"
  ON divisions FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

CREATE POLICY "Admins and leaders can update their divisions"
  ON divisions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
    OR leader_id = auth.uid()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
    OR leader_id = auth.uid()
  );

CREATE POLICY "Admins can delete divisions"
  ON divisions FOR DELETE
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
  );

-- Function to update division progress based on tab completions
CREATE OR REPLACE FUNCTION update_division_progress()
RETURNS TRIGGER AS $$
DECLARE
  avg_progress integer;
  div_id uuid;
BEGIN
  -- Get division_id from aop_submission
  SELECT division_id INTO div_id
  FROM aop_submissions
  WHERE id = NEW.aop_id;

  IF div_id IS NOT NULL THEN
    -- Calculate average progress from all tabs for this division's AOP
    SELECT COALESCE(AVG(completion_percentage)::integer, 0)
    INTO avg_progress
    FROM aop_tab_completion
    WHERE aop_id = NEW.aop_id;

    -- Update division progress
    UPDATE divisions
    SET 
      progress_percentage = avg_progress,
      status = CASE
        WHEN avg_progress = 100 THEN 'submitted'
        WHEN avg_progress > 0 THEN 'in_progress'
        ELSE 'not_started'
      END,
      updated_at = now()
    WHERE id = div_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update division progress
DROP TRIGGER IF EXISTS trigger_update_division_progress ON aop_tab_completion;
CREATE TRIGGER trigger_update_division_progress
  AFTER INSERT OR UPDATE ON aop_tab_completion
  FOR EACH ROW
  EXECUTE FUNCTION update_division_progress();
