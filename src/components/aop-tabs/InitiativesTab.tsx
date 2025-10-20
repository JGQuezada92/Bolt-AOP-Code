import { useState, useEffect } from 'react';
import { Plus, Trash2, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Initiative {
  id?: string;
  initiative_name: string;
  description: string;
  expected_impact: string;
  timeline: string;
  budget_required: number;
  dependencies: string;
  sort_order: number;
}

interface InitiativesTabProps {
  aopId: string;
  disabled?: boolean;
}

export default function InitiativesTab({ aopId, disabled = false }: InitiativesTabProps) {
  const [initiatives, setInitiatives] = useState<Initiative[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [aopId]);

  const loadData = async () => {
    try {
      const { data, error } = await supabase
        .from('aop_initiatives')
        .select('*')
        .eq('aop_id', aopId)
        .order('sort_order');

      if (data) {
        setInitiatives(data);
      }
    } catch (err) {
      console.error('Error loading initiatives:', err);
    } finally {
      setLoading(false);
    }
  };

  const addInitiative = () => {
    const newInitiative: Initiative = {
      initiative_name: '',
      description: '',
      expected_impact: '',
      timeline: '',
      budget_required: 0,
      dependencies: '',
      sort_order: initiatives.length,
    };
    setInitiatives([...initiatives, newInitiative]);
  };

  const removeInitiative = async (index: number) => {
    const initiative = initiatives[index];
    if (initiative.id) {
      await supabase.from('aop_initiatives').delete().eq('id', initiative.id);
    }
    setInitiatives(initiatives.filter((_, i) => i !== index));
  };

  const updateInitiative = (index: number, field: keyof Initiative, value: any) => {
    const updated = [...initiatives];
    updated[index] = { ...updated[index], [field]: value };
    setInitiatives(updated);
  };

  const saveInitiative = async (index: number) => {
    const initiative = initiatives[index];
    try {
      if (initiative.id) {
        await supabase
          .from('aop_initiatives')
          .update(initiative)
          .eq('id', initiative.id);
      } else {
        const { data, error } = await supabase
          .from('aop_initiatives')
          .insert({ ...initiative, aop_id: aopId })
          .select()
          .single();

        if (data) {
          const updated = [...initiatives];
          updated[index] = data;
          setInitiatives(updated);
        }
      }
    } catch (err) {
      console.error('Error saving initiative:', err);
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
          <h2 className="text-xl font-semibold text-gray-900">Strategic Initiatives</h2>
          <p className="text-sm text-gray-600 mt-1">
            Outline major projects and initiatives planned for the fiscal year.
          </p>
        </div>
        {!disabled && (
          <button
            onClick={addInitiative}
            className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100 flex items-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Initiative
          </button>
        )}
      </div>

      {initiatives.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <p className="text-gray-500 mb-4">No initiatives added yet</p>
          {!disabled && (
            <button
              onClick={addInitiative}
              className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 rounded-lg hover:bg-teal-100"
            >
              Add Your First Initiative
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {initiatives.map((initiative, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-6 bg-gray-50">
              <div className="flex items-start gap-4">
                <div className="mt-8 text-gray-400 cursor-move">
                  <GripVertical className="w-5 h-5" />
                </div>
                <div className="flex-1 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Initiative Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      disabled={disabled}
                      value={initiative.initiative_name}
                      onChange={(e) => updateInitiative(index, 'initiative_name', e.target.value)}
                      onBlur={() => saveInitiative(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="e.g., Digital Transformation Project"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      rows={3}
                      disabled={disabled}
                      value={initiative.description}
                      onChange={(e) => updateInitiative(index, 'description', e.target.value)}
                      onBlur={() => saveInitiative(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="Provide detailed description of the initiative..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timeline
                      </label>
                      <input
                        type="text"
                        disabled={disabled}
                        value={initiative.timeline}
                        onChange={(e) => updateInitiative(index, 'timeline', e.target.value)}
                        onBlur={() => saveInitiative(index)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                        placeholder="e.g., Q1-Q3 2026"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Budget Required <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                        <input
                          type="number"
                          disabled={disabled}
                          value={initiative.budget_required}
                          onChange={(e) => updateInitiative(index, 'budget_required', parseFloat(e.target.value) || 0)}
                          onBlur={() => saveInitiative(index)}
                          className="w-full pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Expected Impact
                    </label>
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={initiative.expected_impact}
                      onChange={(e) => updateInitiative(index, 'expected_impact', e.target.value)}
                      onBlur={() => saveInitiative(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="Describe the expected business outcomes and benefits..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Dependencies & Risks
                    </label>
                    <textarea
                      rows={2}
                      disabled={disabled}
                      value={initiative.dependencies}
                      onChange={(e) => updateInitiative(index, 'dependencies', e.target.value)}
                      onBlur={() => saveInitiative(index)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent disabled:bg-gray-100"
                      placeholder="List key dependencies, potential risks, and mitigation strategies..."
                    />
                  </div>
                </div>
                {!disabled && (
                  <button
                    onClick={() => removeInitiative(index)}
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
