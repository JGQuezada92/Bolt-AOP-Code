import { useState, useEffect } from 'react';
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Target,
  Lightbulb,
  Shield,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Loader2
} from 'lucide-react';
import { AIAnalysisResult } from '../types/ai-analysis';

export default function AIAnalystDashboard() {
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    summary: true,
    insights: true,
    recommendations: true,
    risks: true,
    kpis: true
  });

  useEffect(() => {
    loadAnalysis();
  }, []);

  const loadAnalysis = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      const mockAnalysis: AIAnalysisResult = {
        summary: "The budget submission demonstrates strong strategic thinking with clear AI integration plans. Financial projections show realistic growth targets aligned with historical performance. The AI readiness assessment indicates growing adoption with measurable early wins. Key strengths include comprehensive workforce planning and detailed ROI calculations for AI investments. Primary areas for improvement include establishing baseline productivity metrics before implementing workforce changes and developing more robust risk mitigation strategies for AI transformation initiatives.",
        insights: [
          {
            title: "Strong AI Strategy with Clear ROI",
            description: "The department has defined a specific AI strategy with measurable productivity targets. AI investment of $118K is projected to generate $260K in benefits, yielding a 2.2x ROI with 18-month payback period. This demonstrates sophisticated financial planning.",
            category: "ai-readiness",
            severity: "info"
          },
          {
            title: "Revenue Growth Deceleration Risk",
            description: "Net revenue shows concerning growth trajectory: 25% YoY in FY26 slowing to 18% planned for FY27. This deceleration while reducing headcount creates execution risk that should be closely monitored.",
            category: "financial",
            severity: "warning"
          },
          {
            title: "Well-Structured Workforce Planning",
            description: "The workforce planning table demonstrates maturity with role-specific AI augmentation strategies. The plan shows thoughtful reallocation between role levels based on where AI has highest impact.",
            category: "strategic",
            severity: "info"
          },
          {
            title: "Missing Baseline Productivity Metrics",
            description: "Expected productivity improvements of 32% lack concrete FY26 baseline measurements. Without time-tracking data or DORA metrics, ROI claims cannot be validated.",
            category: "operational",
            severity: "warning"
          },
          {
            title: "Competitive AI Adoption Gap",
            description: "Analysis shows awareness of competitor AI adoption levels, noting specific gaps in custom model development and dedicated AI engineering resources. This competitive intelligence strengthens the business case.",
            category: "strategic",
            severity: "info"
          }
        ],
        recommendations: [
          {
            title: "Establish Q1 Productivity Baselines",
            description: "Before implementing headcount changes, deploy time-tracking tools and productivity metrics in Q1 FY27. Measure actual time saved by AI tools to validate the 32% productivity claim. This de-risks workforce reductions.",
            priority: "high",
            estimatedImpact: "Reduces risk of under-delivery; 3-month delay acceptable given $280K annual HC savings at stake"
          },
          {
            title: "Implement DORA Metrics Infrastructure",
            description: "Allocate $45K to implement comprehensive DORA metrics tracking: deployment frequency, lead time, MTTR, change failure rate. Without these measurements, AI's impact on development velocity cannot be validated.",
            priority: "high",
            estimatedImpact: "Enables quantified AI ROI measurement; supports future budget justification"
          },
          {
            title: "Reduce Contractor Spend by Additional $30K",
            description: "Given aggressive AI productivity targets, consider further contractor reduction from $100K to $70K. Tests productivity improvement hypothesis with lower downside risk than permanent HC cuts.",
            priority: "medium",
            estimatedImpact: "$30K additional savings; validates AI claims on variable cost before fixed HC reductions"
          },
          {
            title: "Launch Dedicated AI Champion Role",
            description: "Designate 0.5 FTE (existing senior person, 50% time) to lead AI adoption: prompt engineering best practices, tool optimization, training coordination. Addresses competitive gap without full HC cost.",
            priority: "medium",
            estimatedImpact: "10-15% productivity improvement acceleration vs uncoordinated adoption"
          },
          {
            title: "Create Contingency Budget Reserve",
            description: "Set aside $50K contingency for AI tool cost overruns or emergency contractor hiring if productivity gains don't materialize. Provides flexibility to course-correct mid-year.",
            priority: "low",
            estimatedImpact: "Risk mitigation buffer; enables rapid response to plan deviations"
          }
        ],
        risks: [
          {
            title: "Over-Reliance on Unproven AI Gains",
            description: "The headcount plan reduces staff based on 32% AI productivity improvement, but lacks historical baseline measurements. If gains materialize at only 15-20%, the team will be understaffed by 2-3 FTE equivalents.",
            likelihood: "medium",
            impact: "high",
            mitigation: "Establish Q1 productivity baselines before HC reduction; maintain contractor buffer through Q2; create contingency plan to pause HC changes if metrics show <25% improvement"
          },
          {
            title: "Revenue Growth Deceleration",
            description: "Net revenue growth slowing from 25% to 18% while simultaneously reducing capacity creates compounding risk. If growth continues to slow (to 15% or lower), the business case for HC optimization fails.",
            likelihood: "medium",
            impact: "high",
            mitigation: "Establish monthly revenue tracking dashboard; define Q2 'circuit breaker' metric (if growth <15%, pause HC reduction); preserve $100K contingency for emergency hiring"
          },
          {
            title: "AI Tool Cost Volatility",
            description: "AI vendor pricing is volatile - recent 30% price increases from major vendors. A 50% AI tool cost increase would reduce net AI ROI from $142K to $83K, weakening the business case.",
            likelihood: "low",
            impact: "medium",
            mitigation: "Negotiate multi-year pricing agreements; establish monthly AI spend monitoring with $10K/month alert threshold; develop migration plan to alternative tools"
          },
          {
            title: "Skills Development Underinvestment",
            description: "100 training hours allocated per engineer may be 50% too low for real AI transformation. Insufficient training will result in low tool adoption and failure to achieve productivity targets.",
            likelihood: "medium",
            impact: "medium",
            mitigation: "Plan for 150hr per engineer vs 100hr; allocate additional $30K training contingency; implement peer mentorship program; track training completion vs productivity gains monthly"
          }
        ],
        kpiSuggestions: [
          {
            title: "DORA: Deployment Frequency",
            description: "Number of production deployments per day or week. Calculate as: total deployments / time period. Track by team and service. Industry high performers: multiple deploys per day. Target: 5-10/week by Q4 FY27.",
            rationale: "Deployment frequency is a leading indicator of development velocity and directly measures AI's impact on delivery speed. Validates the claimed 35% code writing productivity improvements."
          },
          {
            title: "Lead Time for Changes",
            description: "Time from code commit to production deployment, measured in hours or days. Calculate as: (deployment timestamp - first commit timestamp) averaged across all changes. High performers: <1 day.",
            rationale: "Lead time directly measures how fast the team ships value to customers. AI assistance should reduce this by 25-40%. Critical for measuring if time saved actually accelerates product delivery."
          },
          {
            title: "AI Tool Adoption Rate by Engineer",
            description: "Percentage of engineers actively using AI tools 20+ hours per month. Calculate monthly as: (# engineers using tools 20+ hours) / total engineers. Target: 90% adoption by Q3 FY27.",
            rationale: "Adoption rate is foundational for AI success - productivity gains only materialize if tools are used. Must reach 85%+ adoption to achieve projected 32% productivity improvement."
          },
          {
            title: "Engineer Productivity Index",
            description: "Composite metric measuring output per engineer: (story points + issues closed + PRs merged) / total FTEs. Normalize by complexity. Baseline in Q1, track monthly. Target: +32% by Q4 FY27.",
            rationale: "Ultimate 'north star' KPI for validating AI's productivity impact. Directly measures if reduced FTEs can deliver equivalent or greater output. Essential for justifying HC changes."
          }
        ],
        aiReadinessScore: 68,
        confidence: "Medium confidence"
      };

      setAnalysis(mockAnalysis);
    } catch (error) {
      console.error('Error loading analysis:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'financial': return 'bg-green-100 text-green-800 border-green-200';
      case 'strategic': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'operational': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'ai-readiness': return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-amber-600" />;
      case 'info': return <CheckCircle className="w-5 h-5 text-blue-600" />;
      default: return null;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-amber-600';
      case 'low': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading AI Analysis...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Analysis Available</h2>
          <p className="text-gray-600">Submit an AOP to generate AI-powered analysis and insights.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">AI Analyst Dashboard</h1>
              <p className="text-indigo-100 mt-1">Comprehensive budget analysis powered by Claude Sonnet 4</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-indigo-100 text-sm">AI Readiness Score</p>
                  <p className="text-3xl font-bold mt-1">{analysis.aiReadinessScore}</p>
                  <p className="text-indigo-200 text-xs mt-1">
                    {analysis.aiReadinessScore >= 61 ? 'Maturing Practice' :
                     analysis.aiReadinessScore >= 31 ? 'Growing Adoption' : 'Early Exploration'}
                  </p>
                </div>
                <div className="relative">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="30"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="none"
                      className="text-white/20"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="30"
                      stroke="currentColor"
                      strokeWidth="6"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 30}`}
                      strokeDashoffset={`${2 * Math.PI * 30 * (1 - analysis.aiReadinessScore / 100)}`}
                      className="text-white"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <Target className="w-8 h-8" />
                <div>
                  <p className="text-indigo-100 text-sm">Analysis Confidence</p>
                  <p className="text-2xl font-bold mt-1">{analysis.confidence.replace(' confidence', '')}</p>
                </div>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-8 h-8" />
                <div>
                  <p className="text-indigo-100 text-sm">Insights Generated</p>
                  <p className="text-2xl font-bold mt-1">
                    {analysis.insights.length + analysis.recommendations.length + analysis.risks.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => toggleSection('summary')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <Brain className="w-5 h-5 text-indigo-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Executive Summary</h2>
            </div>
            {expandedSections.summary ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>
          {expandedSections.summary && (
            <div className="px-6 py-4 border-t border-gray-200">
              <p className="text-gray-700 leading-relaxed">{analysis.summary}</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => toggleSection('insights')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Lightbulb className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Key Insights ({analysis.insights.length})</h2>
            </div>
            {expandedSections.insights ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>
          {expandedSections.insights && (
            <div className="px-6 py-4 border-t border-gray-200 space-y-4">
              {analysis.insights.map((insight, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    {getSeverityIcon(insight.severity)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getCategoryColor(insight.category)}`}>
                          {insight.category}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{insight.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => toggleSection('recommendations')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Recommendations ({analysis.recommendations.length})</h2>
            </div>
            {expandedSections.recommendations ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>
          {expandedSections.recommendations && (
            <div className="px-6 py-4 border-t border-gray-200 space-y-4">
              {analysis.recommendations.map((rec, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                        <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${getPriorityColor(rec.priority)}`}>
                          {rec.priority} priority
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm mb-2">{rec.description}</p>
                      <div className="bg-blue-50 border border-blue-200 rounded p-2">
                        <p className="text-xs text-blue-900"><strong>Impact:</strong> {rec.estimatedImpact}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => toggleSection('risks')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <Shield className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Risk Assessment ({analysis.risks.length})</h2>
            </div>
            {expandedSections.risks ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>
          {expandedSections.risks && (
            <div className="px-6 py-4 border-t border-gray-200 space-y-4">
              {analysis.risks.map((risk, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-2">{risk.title}</h3>
                      <p className="text-gray-700 text-sm mb-3">{risk.description}</p>
                      <div className="grid grid-cols-2 gap-2 mb-3">
                        <div className="bg-gray-50 rounded p-2">
                          <p className="text-xs text-gray-600 mb-1">Likelihood</p>
                          <p className={`text-sm font-medium ${getRiskColor(risk.likelihood)}`}>{risk.likelihood}</p>
                        </div>
                        <div className="bg-gray-50 rounded p-2">
                          <p className="text-xs text-gray-600 mb-1">Impact</p>
                          <p className={`text-sm font-medium ${getRiskColor(risk.impact)}`}>{risk.impact}</p>
                        </div>
                      </div>
                      <div className="bg-green-50 border border-green-200 rounded p-3">
                        <p className="text-xs font-medium text-green-900 mb-1">Mitigation Strategy</p>
                        <p className="text-xs text-green-800">{risk.mitigation}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <button
            onClick={() => toggleSection('kpis')}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">KPI Suggestions ({analysis.kpiSuggestions.length})</h2>
            </div>
            {expandedSections.kpis ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
          </button>
          {expandedSections.kpis && (
            <div className="px-6 py-4 border-t border-gray-200 space-y-4">
              {analysis.kpiSuggestions.map((kpi, idx) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">{kpi.title}</h3>
                  <p className="text-gray-700 text-sm mb-2">{kpi.description}</p>
                  <div className="bg-purple-50 border border-purple-200 rounded p-3">
                    <p className="text-xs font-medium text-purple-900 mb-1">Why This Matters</p>
                    <p className="text-xs text-purple-800">{kpi.rationale}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
