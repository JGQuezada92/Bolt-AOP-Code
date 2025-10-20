export interface AIInsight {
  title: string;
  description: string;
  category: 'financial' | 'strategic' | 'operational' | 'ai-readiness';
  severity: 'info' | 'warning' | 'critical';
}

export interface AIRecommendation {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  estimatedImpact: string;
}

export interface AIRisk {
  title: string;
  description: string;
  likelihood: 'high' | 'medium' | 'low';
  impact: 'high' | 'medium' | 'low';
  mitigation: string;
}

export interface KPISuggestion {
  title: string;
  description: string;
  rationale: string;
}

export interface AIAnalysisResult {
  summary: string;
  insights: AIInsight[];
  recommendations: AIRecommendation[];
  risks: AIRisk[];
  kpiSuggestions: KPISuggestion[];
  aiReadinessScore: number;
  confidence: 'High confidence' | 'Medium confidence' | 'Low confidence';
}

export interface BusinessMetric {
  metricName: string;
  fy2025Actual?: string | number;
  yoyPercent?: string | number;
  fy2026YtdActual?: string | number;
  ytdYoyPercent?: string | number;
  fy2027Plan?: string | number;
  planYoyPercent?: string | number;
}

export interface AIPerformanceMetric {
  metricName: string;
  metricType?: string;
  fy2025Actual?: string | number;
  fy2026Ytd?: string | number;
  fy2027Target: string | number;
  expectedImpact: string;
}

export interface Initiative {
  name: string;
  description: string;
  priority: string;
  owner: string;
  startDate?: string;
  endDate?: string;
  totalCost: string | number;
  isBaseline?: boolean;
  dependencies?: string;
  successMetrics?: string;
  aiIntegrationPlan?: string;
}

export interface WorkforceRole {
  roleLevel: string;
  fy2026CurrentHc: string | number;
  fy2027PlannedHc: string | number;
  hcChange?: string | number;
  aiToolsLeveraged: string;
  tasksAugmented: string;
  expectedProductivityGains: string;
  skillsDevelopmentNeeded: string;
  aiAugmentationStrategy: string;
}

export interface AICostBenefit {
  aiExpenseVendor: string;
  annualCost: string | number;
  expectedSavingsBenefit: string | number;
  paybackPeriod: string;
}

export interface AOPFormData {
  departmentName: string;
  fiscalYear: string;
  teamDescription: string;
  responsibilities: string;
  departmentHead: string;
  teamTenets?: string;
  aiStrategyOverview: string;
  businessMetrics: BusinessMetric[];
  aiPerformanceMetrics: AIPerformanceMetric[];
  metricsCommentary: string;
  performanceAnalysis: string;
  keyOutcomes?: string;
  winsLearnings?: string;
  aiToolsPiloted: string;
  aiKeyWins: string;
  aiMissesChallenges: string;
  aiMeasurableImpacts: string;
  initiatives: Initiative[];
  currentHeadcount: string | number;
  plannedHeadcount: string | number;
  tasksAugmentedByAI: string;
  expectedProductivityImprovement: string;
  skillsDevelopmentNeeded: string;
  hcIncreasesJustification?: string;
  workforceTable: WorkforceRole[];
  aiCostBenefitAnalysis: AICostBenefit[];
  appendixFAQs?: Array<{
    questionKey: string;
    questionText: string;
    answer: string;
    isRequired: boolean;
    isAIFocused: boolean;
  }>;
}

export interface AnalysisRequest {
  departmentName: string;
  fiscalYear: string;
  aopFormData: AOPFormData;
  historicalData?: any[];
  budgetData?: any[];
  supportingDocuments?: any[];
}
