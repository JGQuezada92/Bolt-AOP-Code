/*
  # Add Tab Completion Tracking

  ## Overview
  This migration adds completion tracking for each AOP tab/section to support
  status indicators (red/amber/green) and completion percentages.

  ## New Tables
  
  ### `aop_tab_completion`
  - `id` (uuid, primary key) - Record identifier
  - `aop_id` (uuid, foreign key) - Reference to aop_submissions
  - `tab_name` (text) - Name of the tab (division, introduction, metrics, etc.)
  - `completion_percentage` (integer) - Completion percentage (0-100)
  - `required_fields` (integer) - Total number of required fields
  - `completed_fields` (integer) - Number of completed required fields
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - RLS enabled with department isolation
  - Users can only access their own department's completion data

  ## Notes
  - Status colors determined by completion_percentage:
    - Red: 0-33%
    - Amber: 34-66%
    - Green: 67-100%
*/

-- Create tab completion tracking table
CREATE TABLE IF NOT EXISTS aop_tab_completion (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  tab_name text NOT NULL,
  completion_percentage integer DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  required_fields integer DEFAULT 0,
  completed_fields integer DEFAULT 0,
  updated_at timestamptz DEFAULT now(),
  UNIQUE(aop_id, tab_name)
);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_aop_tab_completion_aop_id ON aop_tab_completion(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_tab_completion_tab_name ON aop_tab_completion(tab_name);

-- Enable Row Level Security
ALTER TABLE aop_tab_completion ENABLE ROW LEVEL SECURITY;

-- RLS Policies for aop_tab_completion
CREATE POLICY "Users can view own department tab completion"
  ON aop_tab_completion FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_tab_completion.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department tab completion"
  ON aop_tab_completion FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_tab_completion.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department tab completion"
  ON aop_tab_completion FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_tab_completion.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_tab_completion.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department tab completion"
  ON aop_tab_completion FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_tab_completion.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );
