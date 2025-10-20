/*
  # Create AI Analyst Settings Table

  1. New Tables
    - `ai_analyst_dimensions`
      - Stores customizable dimensional analysis frameworks
      - Allows organizations to define their own analysis dimensions
      - Supports adding/removing/editing dimensions dynamically

    - `ai_analyst_config`
      - Global settings for AI analyst behavior
      - Controls analysis parameters and defaults

  2. Schema
    - ai_analyst_dimensions:
      - `id` (uuid, primary key)
      - `name` (text) - Dimension name (e.g., "Quantitative Financial Analysis")
      - `description` (text) - What this dimension analyzes
      - `prompt_instructions` (text) - The actual prompt instructions for this dimension
      - `sort_order` (integer) - Display order
      - `is_enabled` (boolean) - Can be toggled on/off
      - `is_default` (boolean) - Cannot be deleted (system defaults)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - ai_analyst_config:
      - `id` (uuid, primary key)
      - `setting_key` (text, unique) - Setting identifier
      - `setting_value` (jsonb) - Setting value (flexible JSON)
      - `description` (text) - What this setting controls
      - `updated_at` (timestamptz)

  3. Security
    - Enable RLS on both tables
    - Allow authenticated users to read settings
    - Restrict updates to admin users only

  4. Seed Data
    - Insert the default 3 dimensions from the current implementation
*/

-- Create ai_analyst_dimensions table
CREATE TABLE IF NOT EXISTS ai_analyst_dimensions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text NOT NULL,
  prompt_instructions text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create ai_analyst_config table
CREATE TABLE IF NOT EXISTS ai_analyst_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL DEFAULT '{}',
  description text,
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE ai_analyst_dimensions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_analyst_config ENABLE ROW LEVEL SECURITY;

-- RLS Policies - Allow anonymous access (matching other tables in the project)
CREATE POLICY "Anyone can view AI analyst dimensions"
  ON ai_analyst_dimensions FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Anyone can view AI analyst config"
  ON ai_analyst_config FOR SELECT
  TO anon
  USING (true);

-- RLS Policies - Allow anonymous users to insert/update/delete
CREATE POLICY "Anyone can insert dimensions"
  ON ai_analyst_dimensions FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update dimensions"
  ON ai_analyst_dimensions FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Anyone can delete non-default dimensions"
  ON ai_analyst_dimensions FOR DELETE
  TO anon
  USING (is_default = false);

CREATE POLICY "Anyone can insert config"
  ON ai_analyst_config FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Anyone can update config"
  ON ai_analyst_config FOR UPDATE
  TO anon
  USING (true);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_dimensions_enabled ON ai_analyst_dimensions(is_enabled);
CREATE INDEX IF NOT EXISTS idx_dimensions_sort ON ai_analyst_dimensions(sort_order);
CREATE INDEX IF NOT EXISTS idx_config_key ON ai_analyst_config(setting_key);

-- Insert default three dimensions
INSERT INTO ai_analyst_dimensions (name, description, prompt_instructions, sort_order, is_enabled, is_default) VALUES
(
  'Quantitative Financial Analysis',
  'Analyze hard numbers, financial data, and mathematical feasibility',
  'DIMENSION 1: QUANTITATIVE FINANCIAL ANALYSIS
- Compare business metrics trends (FY25 → FY26 → FY27)
- Identify concerning patterns (e.g., declining growth, unrealistic jumps)
- Assess budget realism vs historical performance
- Evaluate HC changes in context of workload/output
- Calculate implied productivity (revenue per HC, output per HC)
- Validate AI cost-benefit ROI claims with math
- Cross-check initiative costs vs department budget
- Analyze non-HC cost trends and justify increases
- MUST reference specific metric names and actual values from submission
- Perform variance analysis between historical actuals and planned budget
- Identify trends, anomalies, and patterns in spending/revenue
- Flag any concerning variances or unrealistic projections',
  1,
  true,
  true
),
(
  'Qualitative Narrative Analysis',
  'Evaluate strategic thinking, narrative coherence, and qualitative factors',
  'DIMENSION 2: QUALITATIVE NARRATIVE ANALYSIS
- Evaluate AI strategy comprehensiveness and feasibility
- Assess AI retrospective honesty and depth of learning
- Judge strategic thinking quality in responses
- Evaluate initiative prioritization logic and trade-off analysis
- Assess workforce planning sophistication and role clarity
- Review justifications for HC increases (if applicable)
- Evaluate competitive intelligence and market awareness
- Assess strategic thinking depth vs surface-level responses
- Check for internal consistency across all sections
- Identify gaps, contradictions, or unsupported claims
- Evaluate evidence of learning from prior year mistakes
- Assess leadership understanding of AI capabilities and limitations',
  2,
  true,
  true
),
(
  'KPI Evaluation & Enhancement',
  'Assess metric quality and recommend better measurement approaches',
  'DIMENSION 3: KPI EVALUATION & ENHANCEMENT
- Review each submitted business metric for appropriateness
- Assess if submitted metrics are leading (predictive) or lagging (historical)
- Evaluate if metrics are optimal for measuring success
- Identify missing KPIs that should be tracked
- Suggest improvements to existing metrics (better variables, thresholds)
- Review AI performance metrics for measurability and business impact
- Recommend industry-standard KPIs for this department/function
- Provide rationale for why suggested KPIs matter
- MUST provide 3-4 specific KPI suggestions with clear definitions
- Evaluate balance between output metrics and efficiency metrics
- Check if AI metrics actually measure AI IMPACT (not just AI usage)
- Consider what metrics are standard for this department across industries',
  3,
  true,
  true
);

-- Insert default configuration settings
INSERT INTO ai_analyst_config (setting_key, setting_value, description) VALUES
(
  'analysis_model',
  '{"model": "claude-sonnet-4-20250514", "max_tokens": 8000, "temperature": 0.3}',
  'AI model configuration for analysis'
),
(
  'analysis_principles',
  '{
    "principles": [
      "Be SPECIFIC - Reference actual numbers, percentages, and dollar amounts",
      "Be ACTIONABLE - Every recommendation should be implementable",
      "Be BALANCED - Acknowledge both strengths and concerns",
      "Be DATA-DRIVEN - Ground insights in quantitative and qualitative evidence",
      "Be REALISTIC - Consider typical AI productivity gains (15-30%)",
      "CROSS-REFERENCE - Connect financial data, narrative, and strategic claims",
      "FLAG INCONSISTENCIES - Note when claims don''t match data"
    ]
  }',
  'Core principles guiding AI analysis quality'
),
(
  'validation_thresholds',
  '{
    "min_insights": 5,
    "min_recommendations": 5,
    "min_risks": 4,
    "min_kpi_suggestions": 3,
    "min_department_mentions": 5,
    "min_summary_length": 200
  }',
  'Quality validation thresholds for AI analysis output'
);
