import { useState, useEffect } from 'react';
import { Plus, Trash2, DollarSign } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Resource {
  id?: string;
  resource_type: 'headcount' | 'software' | 'professional_fees' | 'equipment' | 'travel' | 'other';
  description: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  justification: string;
  sort_order: number;
}

interface ResourcesTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function ResourcesTab({ aopId, disabled = false }: ResourcesTabProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_resources')
        .select('*')
        .eq('aop_id', aopId)
        .order('sort_order');

      if (data) {
        setResources(data);
      }
    } catch (err) {
      console.error('Error loading resources:', err);
    } finally {
      setLoading(false);
    }
  };

  const addResource = () => {
    const newResource: Resource = {
      resource_type: 'headcount',
      description: '',
      quantity: 0,
      unit_cost: 0,
      total_cost: 0,
      justification: '',
      sort_order: resources.length,
    };
    setResources([...resources, newResource]);
  };

  const removeResource = async (index: number) => {
    const resource = resources[index];
    if (resource.id) {
      await supabase.from('aop_resources').delete().eq('id', resource.id);
    }
    setResources(resources.filter((_, i) => i !== index));
  };

  const updateResource = (index: number, field: keyof Resource, value: any) => {
    const updated = [...resources];
    updated[index] = { ...updated[index], [field]: value };

    if (field === 'quantity' || field === 'unit_cost') {
      updated[index].total_cost = updated[index].quantity * updated[index].unit_cost;
    }

    setResources(updated);
  };

  const saveResource = async (index: number) => {
    const resource = resources[index];
    try {
      if (resource.id) {
        await supabase
          .from('aop_resources')
          .update(resource)
          .eq('id', resource.id);
      } else {
        const { data, error } = await supabase
          .from('aop_resources')
          .insert({ ...resource, aop_id: aopId })
          .select()
          .single();

        if (data) {
          const updated = [...resources];
          updated[index] = data;
          setResources(updated);
        }
      }
    } catch (err) {
      console.error('Error saving resource:', err);
    }
  };

  const totalBudget = resources.reduce((sum, r) => sum + r.total_cost, 0);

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
          <h2 className="text-xl font-semibold text-gray-900">Resource Requirements</h2>
          <p className="text-sm text-gray-600 mt-1">
            Detail all resources needed including headcount, software, equipment, and other expenses.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-600">Total Budget Request</p>
            <p className="text-2xl font-semibold text-gray-900">
              ${totalBudget.toLocaleString()}
            </p>
          </div>
          {!disabled && (
            <button
              onClick={addResource}
              className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Resource
            </button>
          )}
        </div>
      </div>

      {resources.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-500 mb-4">No resources added yet</p>
          {!disabled && (
            <button
              onClick={addResource}
              className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100"
            >
              Add Your First Resource
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {resources.map((resource, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Resource Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        disabled={disabled}
                        value={resource.resource_type}
                        onChange={(e) => updateResource(index, 'resource_type', e.target.value)}
                        onBlur={() => saveResource(index)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      >
                        <option value="headcount">Headcount</option>
                        <option value="software">Software</option>
                        <option value="professional_fees">Professional Fees</option>
                        <option value="equipment">Equipment</option>
                        <option value="travel">Travel</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Quantity
                      </label>
                      <input
                        type="number"
                        disabled={disabled}
                        value={resource.quantity}
                        onChange={(e) => updateResource(index, 'quantity', parseFloat(e.target.value) || 0)}
                        onBlur={() => saveResource(index)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                        placeholder="0"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Unit Cost
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                        <input
                          type="number"
                          disabled={disabled}
                          value={resource.unit_cost}
                          onChange={(e) => updateResource(index, 'unit_cost', parseFloat(e.target.value) || 0)}
                          onBlur={() => saveResource(index)}
                          className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={resource.description}
                      onChange={(e) => updateResource(index, 'description', e.target.value)}
                      onBlur={() => saveResource(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="e.g., Senior Software Engineer, Project Management Software License"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Business Justification <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={resource.justification}
                      onChange={(e) => updateResource(index, 'justification', e.target.value)}
                      onBlur={() => saveResource(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="Explain why this resource is needed and how it supports your initiatives..."
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <span className="text-sm font-medium text-gray-700">Total Cost:</span>
                    <span className="text-lg font-semibold text-gray-900">
                      ${resource.total_cost.toLocaleString()}
                    </span>
                  </div>
                </div>
                {!disabled && (
                  <button
                    onClick={() => removeResource(index)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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
