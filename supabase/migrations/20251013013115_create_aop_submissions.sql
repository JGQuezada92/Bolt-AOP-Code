/*
  # Create AOP Submissions Schema

  ## Overview
  This migration creates the database schema for Annual Operating Plan (AOP) submissions
  with complete department isolation and role-based access control.

  ## New Tables
  
  ### `users`
  - `id` (uuid, primary key) - User identifier
  - `email` (text, unique) - User email address
  - `full_name` (text) - User's full name
  - `department` (text) - User's department for data isolation
  - `role` (text) - User role (admin, manager, user)
  - `created_at` (timestamptz) - Record creation timestamp
  
  ### `aop_submissions`
  - `id` (uuid, primary key) - Submission identifier
  - `user_id` (uuid, foreign key) - Reference to user who created submission
  - `department` (text) - Department for data isolation
  - `status` (text) - Submission status (draft, submitted, under_review, approved, rejected)
  - `submission_year` (integer) - Fiscal year for the AOP
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  - `submitted_at` (timestamptz) - Submission timestamp
  
  ### `aop_introduction`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key) - Reference to aop_submissions
  - `executive_summary` (text) - Executive summary
  - `department_overview` (text) - Department overview
  - `strategic_alignment` (text) - Strategic alignment details
  - `updated_at` (timestamptz)
  
  ### `aop_metrics`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `metric_name` (text) - Name of the KPI/metric
  - `current_value` (numeric) - Current baseline value
  - `target_value` (numeric) - Target value for the year
  - `measurement_frequency` (text) - How often measured (monthly, quarterly, annually)
  - `description` (text) - Metric description
  - `sort_order` (integer) - Display order
  
  ### `aop_prior_year`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `achievements` (text) - Prior year achievements
  - `challenges` (text) - Challenges faced
  - `lessons_learned` (text) - Lessons learned
  - `budget_vs_actual` (text) - Budget variance analysis
  - `updated_at` (timestamptz)
  
  ### `aop_initiatives`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `initiative_name` (text) - Initiative name
  - `description` (text) - Detailed description
  - `expected_impact` (text) - Expected business impact
  - `timeline` (text) - Implementation timeline
  - `budget_required` (numeric) - Budget requirement
  - `dependencies` (text) - Dependencies and risks
  - `sort_order` (integer)
  
  ### `aop_resources`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `resource_type` (text) - Type (headcount, software, professional_fees, etc.)
  - `description` (text) - Resource description
  - `quantity` (numeric) - Quantity requested
  - `unit_cost` (numeric) - Cost per unit
  - `total_cost` (numeric) - Total cost
  - `justification` (text) - Business justification
  - `sort_order` (integer)
  
  ### `aop_files`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `file_name` (text) - Original file name
  - `file_type` (text) - File type/category (financial_data, supporting_docs)
  - `file_path` (text) - Storage path
  - `file_size` (integer) - File size in bytes
  - `uploaded_at` (timestamptz)
  
  ### `aop_faqs`
  - `id` (uuid, primary key)
  - `aop_id` (uuid, foreign key)
  - `question` (text) - FAQ question
  - `answer` (text) - FAQ answer
  - `sort_order` (integer)

  ## Security
  - RLS enabled on all tables
  - Users can only access their own department's data
  - Admins can access all data
  - All policies check authentication and department membership

  ## Notes
  - Complete department isolation enforced at database level
  - All tables include proper indexes for performance
  - Foreign key constraints maintain data integrity
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  department text NOT NULL,
  role text NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user')),
  created_at timestamptz DEFAULT now()
);

-- Create main AOP submissions table
CREATE TABLE IF NOT EXISTS aop_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE,
  department text NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'under_review', 'approved', 'rejected')),
  submission_year integer NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  submitted_at timestamptz
);

-- Create AOP section tables
CREATE TABLE IF NOT EXISTS aop_introduction (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  executive_summary text DEFAULT '',
  department_overview text DEFAULT '',
  strategic_alignment text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aop_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  current_value numeric DEFAULT 0,
  target_value numeric DEFAULT 0,
  measurement_frequency text DEFAULT 'quarterly' CHECK (measurement_frequency IN ('monthly', 'quarterly', 'annually')),
  description text DEFAULT '',
  sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS aop_prior_year (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  achievements text DEFAULT '',
  challenges text DEFAULT '',
  lessons_learned text DEFAULT '',
  budget_vs_actual text DEFAULT '',
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aop_initiatives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  initiative_name text NOT NULL,
  description text DEFAULT '',
  expected_impact text DEFAULT '',
  timeline text DEFAULT '',
  budget_required numeric DEFAULT 0,
  dependencies text DEFAULT '',
  sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS aop_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  resource_type text NOT NULL CHECK (resource_type IN ('headcount', 'software', 'professional_fees', 'equipment', 'travel', 'other')),
  description text DEFAULT '',
  quantity numeric DEFAULT 0,
  unit_cost numeric DEFAULT 0,
  total_cost numeric DEFAULT 0,
  justification text DEFAULT '',
  sort_order integer DEFAULT 0
);

CREATE TABLE IF NOT EXISTS aop_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('financial_data', 'supporting_docs', 'other')),
  file_path text NOT NULL,
  file_size integer DEFAULT 0,
  uploaded_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS aop_faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aop_id uuid REFERENCES aop_submissions(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text DEFAULT '',
  sort_order integer DEFAULT 0
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_aop_submissions_user_id ON aop_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_aop_submissions_department ON aop_submissions(department);
CREATE INDEX IF NOT EXISTS idx_aop_submissions_status ON aop_submissions(status);
CREATE INDEX IF NOT EXISTS idx_aop_introduction_aop_id ON aop_introduction(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_metrics_aop_id ON aop_metrics(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_prior_year_aop_id ON aop_prior_year(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_initiatives_aop_id ON aop_initiatives(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_resources_aop_id ON aop_resources(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_files_aop_id ON aop_files(aop_id);
CREATE INDEX IF NOT EXISTS idx_aop_faqs_aop_id ON aop_faqs(aop_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_introduction ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_prior_year ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_initiatives ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE aop_faqs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- RLS Policies for aop_submissions (department isolation)
CREATE POLICY "Users can view own department submissions"
  ON aop_submissions FOR SELECT
  TO authenticated
  USING (
    department = (SELECT department FROM users WHERE id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Users can create submissions for own department"
  ON aop_submissions FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND department = (SELECT department FROM users WHERE id = auth.uid())
  );

CREATE POLICY "Users can update own department submissions"
  ON aop_submissions FOR UPDATE
  TO authenticated
  USING (
    department = (SELECT department FROM users WHERE id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    department = (SELECT department FROM users WHERE id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Users can delete own department submissions"
  ON aop_submissions FOR DELETE
  TO authenticated
  USING (
    department = (SELECT department FROM users WHERE id = auth.uid())
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- RLS Policies for aop_introduction
CREATE POLICY "Users can view own department introduction"
  ON aop_introduction FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_introduction.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department introduction"
  ON aop_introduction FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_introduction.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department introduction"
  ON aop_introduction FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_introduction.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_introduction.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department introduction"
  ON aop_introduction FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_introduction.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Apply same RLS pattern to other AOP section tables
CREATE POLICY "Users can view own department metrics"
  ON aop_metrics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_metrics.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department metrics"
  ON aop_metrics FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_metrics.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department metrics"
  ON aop_metrics FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_metrics.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_metrics.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department metrics"
  ON aop_metrics FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_metrics.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Repeat for aop_prior_year
CREATE POLICY "Users can view own department prior year"
  ON aop_prior_year FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_prior_year.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department prior year"
  ON aop_prior_year FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_prior_year.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department prior year"
  ON aop_prior_year FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_prior_year.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_prior_year.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department prior year"
  ON aop_prior_year FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_prior_year.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Repeat for aop_initiatives
CREATE POLICY "Users can view own department initiatives"
  ON aop_initiatives FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_initiatives.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department initiatives"
  ON aop_initiatives FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_initiatives.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department initiatives"
  ON aop_initiatives FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_initiatives.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_initiatives.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department initiatives"
  ON aop_initiatives FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_initiatives.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Repeat for aop_resources
CREATE POLICY "Users can view own department resources"
  ON aop_resources FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_resources.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department resources"
  ON aop_resources FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_resources.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department resources"
  ON aop_resources FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_resources.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_resources.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department resources"
  ON aop_resources FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_resources.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Repeat for aop_files
CREATE POLICY "Users can view own department files"
  ON aop_files FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_files.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department files"
  ON aop_files FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_files.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department files"
  ON aop_files FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_files.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_files.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department files"
  ON aop_files FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_files.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

-- Repeat for aop_faqs
CREATE POLICY "Users can view own department faqs"
  ON aop_faqs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_faqs.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can insert own department faqs"
  ON aop_faqs FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_faqs.aop_id
      AND aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
    )
  );

CREATE POLICY "Users can update own department faqs"
  ON aop_faqs FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_faqs.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_faqs.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );

CREATE POLICY "Users can delete own department faqs"
  ON aop_faqs FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM aop_submissions
      WHERE aop_submissions.id = aop_faqs.aop_id
      AND (
        aop_submissions.department = (SELECT department FROM users WHERE id = auth.uid())
        OR EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin')
      )
    )
  );
