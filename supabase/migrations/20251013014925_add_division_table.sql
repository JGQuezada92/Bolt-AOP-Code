/*
  # Add Division Information Table

  ## Overview
  This migration adds support for division-level information in AOP submissions.

  ## New Tables
  
  ### `aop_division`
  - `id` (uuid, primary key) - Record identifier
  - `aop_id` (uuid, foreign key) - Reference to aop_submissions
  - `division_leader_name` (text) - Name of division leader
  - `total_teams` (integer) - Total number of teams/groups in division
  - `team_details` (text) - Detailed information about teams
  - `headcount_previous_year` (integer) - Headcount for previous fiscal year
  - `headcount_next_year` (integer) - Projected headcount for next fiscal year
  - `fy26_costs` (numeric) - FY26 cost projections
  - `fy27_costs` (numeric) - FY27 cost projections
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - RLS enabled with department isolation
  - Users can only access their own department's division data
  - Admins can access all division data

  ## Notes
  - Maintains consistency with existing AOP table structure
  - Includes proper indexes for performance
*/

-- Create division information table
CREATE TABLE IF NOT EXISTS aop_division (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  division_leader_name text DEFAULT '',
  total_teams integer DEFAULT 0,
  team_details text DEFAULT '',
  headcount_previous_year integer DEFAULT 0,
  headcount_next_year integer DEFAULT 0,
  fy26_costs numeric DEFAULT 0,
  fy27_costs numeric DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_aop_division_aop_id ON aop_division(aop_id);

-- Enable Row Level Security
ALTER TABLE aop_division ENABLE ROW LEVEL SECURITY;

-- RLS Policies for aop_division
CREATE POLICY "Users can view own department division"
  ON aop_division FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_division.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department division"
  ON aop_division FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_division.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department division"
  ON aop_division FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_division.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_division.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department division"
  ON aop_division FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_division.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );
