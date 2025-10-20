import { useState, useEffect } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Metric {
  id?: string;
  metric_name: string;
  current_value: number;
  target_value: number;
  measurement_frequency: 'monthly' | 'quarterly' | 'annually';
  description: string;
  sort_order: number;
}

interface MetricsTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function MetricsTab({ aopId, disabled = false }: MetricsTabProps) {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_metrics')
        .select('*')
        .eq('aop_id', aopId)
        .order('sort_order');

      if (data) {
        setMetrics(data);
      }
    } catch (err) {
      console.error('Error loading metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  const addMetric = () => {
    const newMetric: Metric = {
      metric_name: '',
      current_value: 0,
      target_value: 0,
      measurement_frequency: 'quarterly',
      description: '',
      sort_order: metrics.length,
    };
    setMetrics([...metrics, newMetric]);
  };

  const removeMetric = async (index: number) => {
    const metric = metrics[index];
    if (metric.id) {
      await supabase.from('aop_metrics').delete().eq('id', metric.id);
    }
    setMetrics(metrics.filter((_, i) => i !== index));
  };

  const updateMetric = (index: number, field: keyof Metric, value: any) => {
    const updated = [...metrics];
    updated[index] = { ...updated[index], [field]: value };
    setMetrics(updated);
  };

  const saveMetric = async (index: number) => {
    const metric = metrics[index];
    try {
      if (metric.id) {
        await supabase
          .from('aop_metrics')
          .update(metric)
          .eq('id', metric.id);
      } else {
        const { data, error } = await supabase
          .from('aop_metrics')
          .insert({ ...metric, aop_id: aopId })
          .select()
          .single();

        if (data) {
          const updated = [...metrics];
          updated[index] = data;
          setMetrics(updated);
        }
      }
    } catch (err) {
      console.error('Error saving metric:', err);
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
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Key Performance Indicators</h2>
          <p className="text-sm text-gray-600 mt-1">
            Define measurable metrics that will track your department's success throughout the year.
          </p>
        </div>
        {!disabled && (
          <button
            onClick={addMetric}
            className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Metric
          </button>
        )}
      </div>

      {metrics.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-500 mb-4">No metrics added yet</p>
          {!disabled && (
            <button
              onClick={addMetric}
              className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100"
            >
              Add Your First Metric
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {metrics.map((metric, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
              <div className="flex items-start gap-4">
                <div className="mt-8 text-gray-400 cursor-move">
                  <GripVertical className="w-5 h-5" />
                </div>
                <div className="flex-1 grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Metric Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={metric.metric_name}
                      onChange={(e) => updateMetric(index, 'metric_name', e.target.value)}
                      onBlur={() => saveMetric(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="e.g., Customer Satisfaction Score"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Current Value
                    </label>
                    <input
                      type="number"
                      disabled={disabled}
                      value={metric.current_value}
                      onChange={(e) => updateMetric(index, 'current_value', parseFloat(e.target.value) || 0)}
                      onBlur={() => saveMetric(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Value <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      disabled={disabled}
                      value={metric.target_value}
                      onChange={(e) => updateMetric(index, 'target_value', parseFloat(e.target.value) || 0)}
                      onBlur={() => saveMetric(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Measurement Frequency
                    </label>
                    <select
                      disabled={disabled}
                      value={metric.measurement_frequency}
                      onChange={(e) => updateMetric(index, 'measurement_frequency', e.target.value)}
                      onBlur={() => saveMetric(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                    >
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="annually">Annually</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={metric.description}
                      onChange={(e) => updateMetric(index, 'description', e.target.value)}
                      onBlur={() => saveMetric(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="Explain how this metric will be measured and why it matters..."
                    />
                  </div>
                </div>
                {!disabled && (
                  <button
                    onClick={() => removeMetric(index)}
                    className="mt-8 p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
