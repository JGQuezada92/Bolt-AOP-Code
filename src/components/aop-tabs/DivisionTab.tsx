import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

interface DivisionTabProps {
  aopId: string;
  disabled?: boolean;
  onCompletionChange?: (completed: number, required: number) => void;
}

export default function DivisionTab({ aopId, disabled = false, onCompletionChange }: DivisionTabProps) {
  const [formData, setFormData] = useState({
    division_leader_name: '',
    total_teams: 0,
    team_details: '',
    headcount_previous_year: 0,
    headcount_next_year: 0,
    fy26_costs: 0,
    fy27_costs: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  useEffect(() => {
    calculateCompletion();
  }, [formData]);

  const calculateCompletion = () => {
    const requiredFields = 5;
    let completed = 0;

    if (formData.division_leader_name.trim()) completed++;
    if (formData.total_teams > 0) completed++;
    if (formData.headcount_previous_year > 0) completed++;
    if (formData.headcount_next_year > 0) completed++;
    if (formData.fy26_costs > 0) completed++;

    if (onCompletionChange) {
      onCompletionChange(completed, requiredFields);
    }
  };

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_division')
        .select('*')
        .eq('aop_id', aopId)
        .maybeSingle();

      if (data) {
        setFormData({
          division_leader_name: data.division_leader_name || '',
          total_teams: data.total_teams || 0,
          team_details: data.team_details || '',
          headcount_previous_year: data.headcount_previous_year || 0,
          headcount_next_year: data.headcount_next_year || 0,
          fy26_costs: data.fy26_costs || 0,
          fy27_costs: data.fy27_costs || 0,
        });
      }
    } catch (err) {
      console.error('Error loading division data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('aop_division')
        .upsert({
          aop_id: aopId,
          ...formData,
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
    } catch (err) {
      console.error('Error saving division data:', err);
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
        <h2 className="text-xl font-semibold text-gray-900">Division Information</h2>
        <p className="text-sm text-gray-600 mt-1">
          Provide details about your division structure, leadership, and resource planning.
        </p>
      </div>

      <div className="space-y-6">
        {/* Division Leader Name */}
        <div>
          <label htmlFor="division_leader_name" className="block text-sm font-medium text-gray-700 mb-2">
            Division Leader Name <span className="text-red-500">*</span>
          </label>
          <input
            id="division_leader_name"
            type="text"
            disabled={disabled}
            value={formData.division_leader_name}
            onChange={(e) => handleChange('division_leader_name', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
            placeholder="Enter division leader's full name"
          />
        </div>

        {/* Total Number of Teams */}
        <div>
          <label htmlFor="total_teams" className="block text-sm font-medium text-gray-700 mb-2">
            Total Number of Teams / Groups <span className="text-red-500">*</span>
          </label>
          <input
            id="total_teams"
            type="number"
            disabled={disabled}
            value={formData.total_teams}
            onChange={(e) => handleChange('total_teams', parseInt(e.target.value) || 0)}
            onBlur={handleSave}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
            placeholder="0"
            min="0"
          />
        </div>

        {/* Team Details */}
        <div>
          <label htmlFor="team_details" className="block text-sm font-medium text-gray-700 mb-2">
            Team Details
          </label>
          <textarea
            id="team_details"
            rows={5}
            disabled={disabled}
            value={formData.team_details}
            onChange={(e) => handleChange('team_details', e.target.value)}
            onBlur={handleSave}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
            placeholder="Describe each team/group within your division, their primary functions, and key responsibilities..."
          />
          <p className="text-xs text-gray-500 mt-1">Provide an overview of each team's purpose and structure.</p>
        </div>

        {/* Headcount Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="headcount_previous_year" className="block text-sm font-medium text-gray-700 mb-2">
              Headcount (Previous Year) <span className="text-red-500">*</span>
            </label>
            <input
              id="headcount_previous_year"
              type="number"
              disabled={disabled}
              value={formData.headcount_previous_year}
              onChange={(e) => handleChange('headcount_previous_year', parseInt(e.target.value) || 0)}
              onBlur={handleSave}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
              placeholder="0"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">Total FTE count for FY25</p>
          </div>

          <div>
            <label htmlFor="headcount_next_year" className="block text-sm font-medium text-gray-700 mb-2">
              Headcount (Next Year) <span className="text-red-500">*</span>
            </label>
            <input
              id="headcount_next_year"
              type="number"
              disabled={disabled}
              value={formData.headcount_next_year}
              onChange={(e) => handleChange('headcount_next_year', parseInt(e.target.value) || 0)}
              onBlur={handleSave}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
              placeholder="0"
              min="0"
            />
            <p className="text-xs text-gray-500 mt-1">Projected FTE count for FY26</p>
          </div>
        </div>

        {/* Headcount Change Indicator */}
        {formData.headcount_previous_year > 0 && (
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex-1">
              <p className="text-sm text-gray-700">
                <span className="font-medium">Headcount Change:</span>
                {' '}
                {formData.headcount_next_year - formData.headcount_previous_year > 0 ? (
                  <span className="text-green-700 font-semibold">
                    +{formData.headcount_next_year - formData.headcount_previous_year}
                  </span>
                ) : formData.headcount_next_year - formData.headcount_previous_year < 0 ? (
                  <span className="text-red-700 font-semibold">
                    {formData.headcount_next_year - formData.headcount_previous_year}
                  </span>
                ) : (
                  <span className="text-gray-700 font-semibold">No change</span>
                )}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {Math.abs(((formData.headcount_next_year - formData.headcount_previous_year) / formData.headcount_previous_year) * 100).toFixed(1)}%
                {' '}
                {formData.headcount_next_year - formData.headcount_previous_year > 0 ? 'increase' : formData.headcount_next_year - formData.headcount_previous_year < 0 ? 'decrease' : 'change'}
              </p>
            </div>
          </div>
        )}

        {/* Cost Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="fy26_costs" className="block text-sm font-medium text-gray-700 mb-2">
              FY 26 Costs <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input
                id="fy26_costs"
                type="number"
                disabled={disabled}
                value={formData.fy26_costs}
                onChange={(e) => handleChange('fy26_costs', parseFloat(e.target.value) || 0)}
                onBlur={handleSave}
                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Total projected costs for fiscal year 2026</p>
          </div>

          <div>
            <label htmlFor="fy27_costs" className="block text-sm font-medium text-gray-700 mb-2">
              FY 27 Costs <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">$</span>
              <input
                id="fy27_costs"
                type="number"
                disabled={disabled}
                value={formData.fy27_costs}
                onChange={(e) => handleChange('fy27_costs', parseFloat(e.target.value) || 0)}
                onBlur={handleSave}
                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-all text-sm"
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Total projected costs for fiscal year 2027</p>
          </div>
        </div>

        {/* Cost Summary */}
        {(formData.fy26_costs > 0 || formData.fy27_costs > 0) && (
          <div className="p-5 bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg border border-teal-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs text-gray-600 mb-1">FY26 Total</p>
                <p className="text-xl font-semibold text-gray-900">
                  ${formData.fy26_costs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">FY27 Total</p>
                <p className="text-xl font-semibold text-gray-900">
                  ${formData.fy27_costs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-600 mb-1">Year-over-Year Change</p>
                <p className={`text-xl font-semibold ${
                  formData.fy27_costs - formData.fy26_costs > 0
                    ? 'text-orange-600'
                    : formData.fy27_costs - formData.fy26_costs < 0
                    ? 'text-green-600'
                    : 'text-gray-900'
                }`}>
                  {formData.fy27_costs - formData.fy26_costs > 0 ? '+' : ''}
                  ${(formData.fy27_costs - formData.fy26_costs).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                {formData.fy26_costs > 0 && (
                  <p className="text-xs text-gray-600 mt-0.5">
                    ({Math.abs(((formData.fy27_costs - formData.fy26_costs) / formData.fy26_costs) * 100).toFixed(1)}%
                    {' '}
                    {formData.fy27_costs - formData.fy26_costs > 0 ? 'increase' : formData.fy27_costs - formData.fy26_costs < 0 ? 'decrease' : 'change'})
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
