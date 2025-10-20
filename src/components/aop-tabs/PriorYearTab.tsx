import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface PriorYearTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function PriorYearTab({ aopId, disabled = false }: PriorYearTabProps) {
  const [formData, setFormData] = useState({
    achievements: '',
    challenges: '',
    lessons_learned: '',
    budget_vs_actual: '',
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_prior_year')
        .select('*')
        .eq('aop_id', aopId)
        .maybeSingle();

      if (data) {
        setFormData({
          achievements: data.achievements || '',
          challenges: data.challenges || '',
          lessons_learned: data.lessons_learned || '',
          budget_vs_actual: data.budget_vs_actual || '',
        });
      }
    } catch (err) {
      console.error('Error loading prior year data:', err);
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
        .from('aop_prior_year')
        .upsert({
          aop_id: aopId,
          ...formData,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error saving prior year data:', err);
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
        <h2 className="text-xl font-semibold text-gray-900">Prior Year Performance</h2>
        <p className="text-sm text-gray-600 mt-1">
          Reflect on the previous fiscal year's performance, challenges, and learnings.
        </p>
      </div>

      <div className="space-y-6">
        <div>
          <label htmlFor="achievements" className="block text-sm font-medium text-gray-700 mb-2">
            Key Achievements <span className="text-red-500">*</span>
          </label>
          <textarea
            id="achievements"
            rows={5}
            disabled={disabled}
            value={formData.achievements}
            onChange={(e) => handleChange('achievements', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="List major accomplishments, successful projects, and milestones reached in the prior year..."
          />
        </div>

        <div>
          <label htmlFor="challenges" className="block text-sm font-medium text-gray-700 mb-2">
            Challenges Faced
          </label>
          <textarea
            id="challenges"
            rows={5}
            disabled={disabled}
            value={formData.challenges}
            onChange={(e) => handleChange('challenges', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Describe obstacles encountered, unmet goals, and areas that required course correction..."
          />
        </div>

        <div>
          <label htmlFor="lessons_learned" className="block text-sm font-medium text-gray-700 mb-2">
            Lessons Learned
          </label>
          <textarea
            id="lessons_learned"
            rows={5}
            disabled={disabled}
            value={formData.lessons_learned}
            onChange={(e) => handleChange('lessons_learned', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Share insights gained and how they will inform future planning and execution..."
          />
        </div>

        <div>
          <label htmlFor="budget_vs_actual" className="block text-sm font-medium text-gray-700 mb-2">
            Budget vs. Actual Analysis <span className="text-red-500">*</span>
          </label>
          <textarea
            id="budget_vs_actual"
            rows={5}
            disabled={disabled}
            value={formData.budget_vs_actual}
            onChange={(e) => handleChange('budget_vs_actual', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors"
            placeholder="Provide variance analysis comparing budgeted amounts to actual spending. Explain significant differences..."
          />
        </div>
      </div>
    </div>
  );
}
