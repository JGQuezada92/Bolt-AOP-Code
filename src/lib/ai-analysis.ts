import { AnalysisRequest, AIAnalysisResult } from '../types/ai-analysis';
import { supabase } from './supabase';

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-20250514';
const MAX_TOKENS = 8000;
const TEMPERATURE = 0.3;

interface AnalysisDimension {
  id: string;
  name: string;
  description: string;
  prompt_instructions: string;
  sort_order: number;
  is_enabled: boolean;
}

async function loadAnalysisDimensions(): Promise<AnalysisDimension[]> {
  try {
    const { data, error } = await supabase
      .from('ai_analyst_dimensions')
      .select('*')
      .eq('is_enabled', true)
      .order('sort_order');

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error loading dimensions, using defaults:', error);
    return [];
  }
}

const DEPARTMENT_FOCUS: Record<string, { focusAreas: string[]; avoidTopics: string[] }> = {
  'Finance': {
    focusAreas: [
      'Financial close processes, accuracy, timeliness',
      'FP&A capabilities, forecasting, variance analysis',
      'Accounting systems (NetSuite, Workday, etc.)',
      'Audit readiness, SOX compliance, controls',
      'Financial reporting quality and automation',
      'Team structure (controllers, analysts, accountants)'
    ],
    avoidTopics: [
      'Software development (code, GitHub, deployments)',
      'Marketing campaigns or lead generation',
      'Sales pipeline or quota attainment'
    ]
  },
  'IT/Engineering': {
    focusAreas: [
      'Development velocity, code quality, PR cycle time',
      'Engineering productivity and tool effectiveness',
      'System architecture, scalability, reliability',
      'Cloud infrastructure costs and optimization',
      'Technical debt management',
      'Engineering team structure and skill levels'
    ],
    avoidTopics: [
      'Financial close processes or month-end',
      'Accounting system implementations',
      'Marketing ROI or campaign performance'
    ]
  },
  'Marketing': {
    focusAreas: [
      'Lead generation and MQL/SQL conversion',
      'Campaign ROI and CAC efficiency',
      'Brand awareness and market reach',
      'Content production and distribution',
      'Marketing automation and tech stack',
      'Creative team vs performance marketing balance'
    ],
    avoidTopics: [
      'Code quality or deployment velocity',
      'Financial close or audit processes',
      'Sales quota or deal closure'
    ]
  },
  'Sales': {
    focusAreas: [
      'Sales pipeline velocity and conversion rates',
      'Quota attainment and deal closure',
      'Customer acquisition cost (CAC) and LTV',
      'Sales team productivity and tools',
      'Territory planning and resource allocation',
      'Sales enablement and training'
    ],
    avoidTopics: [
      'Code deployment or system architecture',
      'Financial reporting or accounting',
      'Content marketing or brand campaigns'
    ]
  },
  'HR': {
    focusAreas: [
      'Talent acquisition and retention',
      'Employee engagement and satisfaction',
      'Compensation and benefits administration',
      'Performance management and development',
      'HR systems and automation',
      'Compliance and employee relations'
    ],
    avoidTopics: [
      'Software development metrics',
      'Financial close processes',
      'Marketing campaign performance'
    ]
  },
  'Operations': {
    focusAreas: [
      'Operational efficiency and process optimization',
      'Supply chain management',
      'Vendor management and procurement',
      'Facilities and logistics',
      'Business process automation',
      'Cost reduction initiatives'
    ],
    avoidTopics: [
      'Code quality or development velocity',
      'Financial accounting or audit',
      'Marketing creative or campaigns'
    ]
  },
  'Product': {
    focusAreas: [
      'Product roadmap and feature prioritization',
      'User research and customer feedback',
      'Product-market fit and growth metrics',
      'Product analytics and data-driven decisions',
      'Cross-functional collaboration',
      'Product development lifecycle'
    ],
    avoidTopics: [
      'Engineering implementation details',
      'Financial reporting processes',
      'Marketing campaign execution'
    ]
  },
  'Customer Success': {
    focusAreas: [
      'Customer retention and churn reduction',
      'Net Promoter Score (NPS) and satisfaction',
      'Customer onboarding and adoption',
      'Support ticket resolution and SLAs',
      'Account expansion and upsells',
      'Customer health scoring'
    ],
    avoidTopics: [
      'Code development or deployments',
      'Financial close or accounting',
      'Marketing lead generation'
    ]
  }
};

export async function buildAnalysisPrompt(request: AnalysisRequest): Promise<string> {
  const { departmentName, fiscalYear, aopFormData } = request;
  const focusAreas = DEPARTMENT_FOCUS[departmentName] || DEPARTMENT_FOCUS['IT/Engineering'];

  const customDimensions = await loadAnalysisDimensions();

  const prompt = `You are an expert FP&A (Financial Planning & Analysis) analyst with deep expertise in AI strategy and digital transformation, providing comprehensive budget analysis for the ${departmentName} department's ${fiscalYear} AOP submission.

⚠️ CRITICAL INSTRUCTION: This analysis is for the ${departmentName} department. You MUST:
- Use ONLY the actual data, metrics, and initiatives from the ${departmentName} department provided below
- Tailor ALL analysis, insights, and recommendations specifically to the ${departmentName} function
- DO NOT use generic IT/Engineering examples (like GitHub Copilot, code quality, deployment velocity, etc.) UNLESS the department is IT/Engineering
- DO NOT use generic Finance examples (like close process, audit readiness, financial reporting, etc.) UNLESS the department is Finance
- Understand the department's unique function, success metrics, and strategic priorities

FOR ${departmentName.toUpperCase()} DEPARTMENT - Focus on:
${focusAreas.focusAreas.map(area => `  • ${area}`).join('\n')}

DO NOT reference:
${focusAreas.avoidTopics.map(topic => `  • ${topic}`).join('\n')}

DEPARTMENT-SPECIFIC SUBMISSION DATA FOR ${departmentName}:

1. INTRODUCTION & AI STRATEGY:
   - Department: ${aopFormData.departmentName}
   - Fiscal Year: ${aopFormData.fiscalYear}
   - Team Description: ${aopFormData.teamDescription}
   - Key Responsibilities: ${aopFormData.responsibilities}
   - Department Head: ${aopFormData.departmentHead}
   - AI Strategy Overview: ${aopFormData.aiStrategyOverview}

2. KEY METRICS:
   Business Metrics (${aopFormData.businessMetrics.length} total):
${aopFormData.businessMetrics.map(m => `   - ${m.metricName}:
     FY2025 Actual: ${m.fy2025Actual || 'N/A'}
     YoY %: ${m.yoyPercent || 'N/A'}
     FY2026 YTD: ${m.fy2026YtdActual || 'N/A'}
     YTD YoY %: ${m.ytdYoyPercent || 'N/A'}
     FY2027 Plan: ${m.fy2027Plan || 'N/A'}
     Plan YoY %: ${m.planYoyPercent || 'N/A'}`).join('\n')}

   AI Performance Metrics (${aopFormData.aiPerformanceMetrics.length} total):
${aopFormData.aiPerformanceMetrics.map(m => `   - ${m.metricName} (Type: ${m.metricType || 'N/A'})
     FY2025: ${m.fy2025Actual || 'N/A'}
     FY2026 YTD: ${m.fy2026Ytd || 'N/A'}
     FY2027 Target: ${m.fy2027Target}
     Expected Impact: ${m.expectedImpact}`).join('\n')}

3. PRIOR YEAR REVIEW & AI RETROSPECTIVE:
   - Metrics Commentary: ${aopFormData.metricsCommentary}
   - Performance Analysis: ${aopFormData.performanceAnalysis}
   - AI Tools Piloted: ${aopFormData.aiToolsPiloted}
   - AI Key Wins: ${aopFormData.aiKeyWins}
   - AI Misses/Challenges: ${aopFormData.aiMissesChallenges}
   - AI Measurable Impacts: ${aopFormData.aiMeasurableImpacts}

4. KEY INITIATIVES (${aopFormData.initiatives.length} total):
${aopFormData.initiatives.map(i => `   Initiative: ${i.name}
   - Description: ${i.description}
   - Priority: ${i.priority}
   - Owner: ${i.owner}
   - Total Cost: $${i.totalCost}
   - AI Integration Plan: ${i.aiIntegrationPlan || 'N/A'}
   - Start Date: ${i.startDate || 'N/A'}
   - End Date: ${i.endDate || 'N/A'}
   - Is Baseline: ${i.isBaseline || false}`).join('\n\n')}

5. RESOURCE PLANNING & AI-ENABLED WORKFORCE:
   - Current Headcount (FY2026): ${aopFormData.currentHeadcount}
   - Planned Headcount (FY2027): ${aopFormData.plannedHeadcount}
   - HC Change: ${Number(aopFormData.plannedHeadcount) - Number(aopFormData.currentHeadcount)}
   - Tasks Augmented by AI: ${aopFormData.tasksAugmentedByAI}
   - Expected Productivity Improvement: ${aopFormData.expectedProductivityImprovement}
   - Skills Development Needed: ${aopFormData.skillsDevelopmentNeeded}
   - HC Justification: ${aopFormData.hcIncreasesJustification || 'N/A'}

   Workforce Planning (${aopFormData.workforceTable.length} roles):
${aopFormData.workforceTable.map(r => `   - ${r.roleLevel}:
     Current HC: ${r.fy2026CurrentHc}
     Planned HC: ${r.fy2027PlannedHc}
     Change: ${r.hcChange || 'N/A'}
     AI Tools: ${r.aiToolsLeveraged}
     Tasks Augmented: ${r.tasksAugmented}
     Productivity Gains: ${r.expectedProductivityGains}
     AI Strategy: ${r.aiAugmentationStrategy}`).join('\n\n')}

   AI Cost-Benefit Analysis:
${aopFormData.aiCostBenefitAnalysis.map(cb => `   - ${cb.aiExpenseVendor}: Cost $${cb.annualCost}, Benefit $${cb.expectedSavingsBenefit}, Payback: ${cb.paybackPeriod}`).join('\n')}

CRITICAL ANALYSIS REQUIREMENTS:

You MUST perform ${customDimensions.length > 0 ? `${customDimensions.length}-DIMENSIONAL` : 'MULTI-DIMENSIONAL'} ANALYSIS:

${customDimensions.length > 0
  ? customDimensions.map((dim, idx) => `
${dim.prompt_instructions}
`).join('\n')
  : `
DIMENSION 1: QUANTITATIVE FINANCIAL ANALYSIS
- Compare business metrics trends (FY25 → FY26 → FY27)
- Identify concerning patterns (e.g., declining growth, unrealistic jumps)
- Assess budget realism vs historical performance
- Evaluate HC changes in context of workload/output
- Calculate implied productivity (revenue per HC, output per HC)
- Validate AI cost-benefit ROI claims with math
- Cross-check initiative costs vs department budget
- MUST reference specific metric names and actual values from submission

DIMENSION 2: QUALITATIVE NARRATIVE ANALYSIS
- Evaluate AI strategy comprehensiveness and feasibility
- Assess AI retrospective honesty and depth of learning
- Evaluate initiative prioritization logic and trade-off analysis
- Assess workforce planning sophistication and role clarity
- Review justifications for HC increases (if applicable)
- Check for internal consistency across all sections
- Identify gaps, contradictions, or unsupported claims

DIMENSION 3: KPI EVALUATION & ENHANCEMENT
- Review each submitted business metric for appropriateness
- Assess if submitted metrics are leading (predictive) or lagging (historical)
- Evaluate if metrics are optimal for measuring success
- Identify missing KPIs that should be tracked
- Suggest improvements to existing metrics
- Review AI performance metrics for measurability and business impact
- Recommend industry-standard KPIs for this department/function
- Provide rationale for why suggested KPIs matter
- MUST provide 3-4 specific KPI suggestions with clear definitions
`}

CRITICAL WARNINGS - DEPARTMENT SPECIFICITY:
⚠️ You MUST tailor analysis to the ${departmentName} department's actual function
⚠️ DO NOT use examples from other functions
⚠️ Reference ACTUAL data from the submission, not hypothetical scenarios
⚠️ All insights must tie to specific form fields, metrics, or initiatives
⚠️ Cite actual dollar amounts, percentages, and headcount numbers from submission
⚠️ Department name "${departmentName}" must appear 10+ times in your analysis

OUTPUT REQUIREMENTS:

Return ONLY a valid JSON object with this EXACT structure:

{
  "summary": "2-3 paragraph executive summary covering: (1) Overall budget assessment (feasible/risky), (2) AI readiness evaluation, (3) Key concerns and strengths, (4) Primary recommendation",

  "insights": [
    {
      "title": "Concise insight title (5-10 words)",
      "description": "Detailed explanation with specific data references (metrics, dollar amounts, percentages, initiative names). MUST cite actual submission data.",
      "category": "financial" | "strategic" | "operational" | "ai-readiness",
      "severity": "info" | "warning" | "critical"
    }
  ],

  "recommendations": [
    {
      "title": "Specific, actionable recommendation (5-10 words)",
      "description": "Detailed explanation of what to do, why, and expected impact. Reference specific initiatives, metrics, or costs from submission.",
      "priority": "high" | "medium" | "low",
      "estimatedImpact": "Quantified impact (% improvement, $ saved, HC reduced, time saved)"
    }
  ],

  "risks": [
    {
      "title": "Specific risk (5-10 words)",
      "description": "Detailed risk explanation with likelihood and impact. Cite specific form data.",
      "likelihood": "high" | "medium" | "low",
      "impact": "high" | "medium" | "low",
      "mitigation": "Specific actions to reduce risk"
    }
  ],

  "kpiSuggestions": [
    {
      "title": "Suggested KPI name",
      "description": "What to measure and how to calculate it. Be specific about numerator/denominator, frequency, target ranges.",
      "rationale": "Why this KPI matters for the ${departmentName} department. Connect to strategic priorities, business outcomes, or areas lacking visibility."
    }
  ],

  "aiReadinessScore": 0-100 scale with these definitions:
    - 0-30: "Early Exploration" (minimal AI usage, vague strategy, no proven wins)
    - 31-60: "Growing Adoption" (some AI tools, early wins, forming strategy)
    - 61-80: "Maturing Practice" (broad AI adoption, clear strategy, measurable ROI)
    - 81-100: "AI-Native Operation" (comprehensive AI integration, proven transformation)

  Scoring factors:
  - AI strategy quality and specificity (0-20 points)
  - FY26 AI wins evidence and measurability (0-20 points)
  - FY27 AI plan comprehensiveness (0-20 points)
  - Productivity estimates realism and backing (0-15 points)
  - Cost-benefit sophistication and ROI clarity (0-15 points)
  - Workforce planning quality and role-level detail (0-10 points),

  "confidence": "High confidence" | "Medium confidence" | "Low confidence"

  Confidence based on:
  - Data completeness (all sections filled)
  - Metric quality (historical baselines, clear targets)
  - Justification depth (detailed reasoning, quantified claims)
  - Internal consistency (no contradictions)
}

DO NOT include any text before or after the JSON.
DO NOT wrap in markdown code blocks.
Return ONLY the JSON object.`;

  return prompt;
}

export async function analyzeAOPSubmission(
  request: AnalysisRequest,
  apiKey: string,
  maxRetries = 3
): Promise<AIAnalysisResult> {
  let attempt = 0;
  let lastError: Error | null = null;

  while (attempt < maxRetries) {
    try {
      attempt++;
      console.log(`Analysis attempt ${attempt}/${maxRetries}...`);

      const prompt = await buildAnalysisPrompt(request);

      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: MAX_TOKENS,
          temperature: TEMPERATURE,
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        })
      });

      if (!response.ok) {
        if (response.status === 429) {
          const waitTime = Math.pow(2, attempt) * 1000;
          console.log(`Rate limited. Waiting ${waitTime}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }

        if (response.status >= 500) {
          console.warn(`Server error ${response.status}. Retrying...`);
          await new Promise(resolve => setTimeout(resolve, 2000));
          continue;
        }

        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const analysisText = data.content[0].text;

      const result = JSON.parse(analysisText) as AIAnalysisResult;

      const validatedResult = validateAnalysisResponse(result, request);

      return validatedResult;

    } catch (error) {
      lastError = error as Error;
      console.error(`Attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  throw new Error(`Analysis failed after ${maxRetries} attempts. Last error: ${lastError?.message}`);
}

export function validateAnalysisResponse(
  result: AIAnalysisResult,
  request: AnalysisRequest
): AIAnalysisResult {
  if (!result.summary || result.summary.length < 200) {
    console.warn('Summary is too brief (<200 chars)');
  }

  if (!result.insights || result.insights.length < 5) {
    console.warn('Insufficient insights (<5)');
  }

  if (!result.recommendations || result.recommendations.length < 5) {
    console.warn('Insufficient recommendations (<5)');
  }

  if (!result.risks || result.risks.length < 4) {
    console.warn('Insufficient risks (<4)');
  }

  if (!result.kpiSuggestions || result.kpiSuggestions.length < 3) {
    console.warn('Insufficient KPI suggestions (<3)');
  }

  if (result.aiReadinessScore < 0 || result.aiReadinessScore > 100) {
    console.warn('AI Readiness Score out of range (0-100)');
  }

  const departmentName = request.departmentName.toLowerCase();
  const analysisText = JSON.stringify(result).toLowerCase();
  const deptMentions = (analysisText.match(new RegExp(departmentName, 'g')) || []).length;

  if (deptMentions < 5) {
    console.warn(
      `⚠️ WARNING: Department "${departmentName}" only mentioned ${deptMentions} times. Analysis may not be sufficiently tailored.`
    );
  }

  return result;
}
