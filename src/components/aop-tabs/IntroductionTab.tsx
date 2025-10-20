import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface IntroductionTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function IntroductionTab({ aopId, disabled = false }: IntroductionTabProps) {
  const [formData, setFormData] = useState({
    executive_summary: '',
    department_overview: '',
    strategic_alignment: '',
    ai_strategy_overview: '',
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_introduction')
        .select('*')
        .eq('aop_id', aopId)
        .maybeSingle();

      if (data) {
        setFormData({
          executive_summary: data.executive_summary || '',
          department_overview: data.department_overview || '',
          strategic_alignment: data.strategic_alignment || '',
          ai_strategy_overview: data.ai_strategy_overview || '',
        });
      }
    } catch (err) {
      console.error('Error loading introduction:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('aop_introduction')
        .upsert({
          aop_id: aopId,
          ...formData,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error saving introduction:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Introduction</h2>
        <p className="text-sm text-gray-600 mt-1">
          Provide an overview of your department's strategic direction and alignment with organizational goals.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="executive_summary" className="block text-sm font-medium text-gray-700 mb-2">
            Executive Summary <span className="text-red-500">*</span>
          </label>
          <textarea
            id="executive_summary"
            rows={6}
            disabled={disabled}
            value={formData.executive_summary}
            onChange={(e) => handleChange('executive_summary', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Provide a high-level summary of your department's goals and priorities for the fiscal year..."
          />
          <p className="text-xs text-gray-500 mt-1">Briefly describe your department's key objectives and how they support the organization's mission.</p>
        </div>

        <div>
          <label htmlFor="department_overview" className="block text-sm font-medium text-gray-700 mb-2">
            Department Overview <span className="text-red-500">*</span>
          </label>
          <textarea
            id="department_overview"
            rows={6}
            disabled={disabled}
            value={formData.department_overview}
            onChange={(e) => handleChange('department_overview', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Describe your department's structure, key functions, and areas of responsibility..."
          />
          <p className="text-xs text-gray-500 mt-1">Include information about your team size, key functions, and operational scope.</p>
        </div>

        <div>
          <label htmlFor="strategic_alignment" className="block text-sm font-medium text-gray-700 mb-2">
            Strategic Alignment <span className="text-red-500">*</span>
          </label>
          <textarea
            id="strategic_alignment"
            rows={6}
            disabled={disabled}
            value={formData.strategic_alignment}
            onChange={(e) => handleChange('strategic_alignment', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Explain how your department's goals align with the organization's strategic priorities..."
          />
          <p className="text-xs text-gray-500 mt-1">Demonstrate how your initiatives support broader organizational objectives.</p>
        </div>

        <div className="border-t border-purple-200 pt-6">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-purple-100 rounded">
              <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">AI Strategy (FY27)</h3>
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-medium rounded">AI-Focused</span>
          </div>

          <div>
            <label htmlFor="ai_strategy_overview" className="block text-sm font-medium text-gray-700 mb-2">
              AI Strategy Overview <span className="text-red-500">*</span>
            </label>
            <textarea
              id="ai_strategy_overview"
              rows={8}
              disabled={disabled}
              value={formData.ai_strategy_overview}
              onChange={(e) => handleChange('ai_strategy_overview', e.target.value)}
              onBlur={handleSave}
              className="w-full px-4 py-3 border border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors bg-purple-50/30"
              placeholder="Describe how AI will transform your team's operations in FY27. Include: (1) Specific AI tools planned (GitHub Copilot, Claude, custom models), (2) Expected productivity improvements (%) by function, (3) Tasks to be augmented, (4) Skills needed, (5) Expected HC impact..."
            />
            <div className="mt-2 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-xs text-purple-900 font-medium mb-1">What to include:</p>
              <ul className="text-xs text-purple-800 space-y-1 ml-4 list-disc">
                <li>Specific AI tools and adoption timeline (e.g., "GitHub Copilot 100% by Q2")</li>
                <li>Quantified productivity targets (e.g., "35% reduction in code writing time")</li>
                <li>Tasks to be augmented or automated</li>
                <li>Skills development needed (prompt engineering, AI tool training)</li>
                <li>Expected impact on headcount and output</li>
              </ul>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              <span className={formData.ai_strategy_overview.length < 200 ? 'text-amber-600' : 'text-green-600'}>
                {formData.ai_strategy_overview.length} characters
              </span>
              {' - '}Recommended: 200-400 characters for comprehensive strategy
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
