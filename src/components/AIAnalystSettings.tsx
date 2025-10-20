import { useState, useEffect } from 'react';
import { Plus, Trash2, GripVertical, Save, RotateCcw, AlertCircle, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface Dimension {
  id: string;
  name: string;
  description: string;
  prompt_instructions: string;
  sort_order: number;
  is_enabled: boolean;
  is_default: boolean;
}

export default function AIAnalystSettings() {
  const [dimensions, setDimensions] = useState<Dimension[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [expandedDimensions, setExpandedDimensions] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadDimensions();
  }, []);

  const loadDimensions = async () => {
    try {
      const { data, error } = await supabase
        .from('ai_analyst_dimensions')
        .select('*')
        .order('sort_order');

      if (error) {
        if (error.code === '42P01') {
          showMessage('error', 'Database tables not found. Migration needs to be applied.');
        }
        throw error;
      }

      setDimensions(data || []);

      if (data && data.length > 0) {
        setExpandedDimensions(new Set([data[0].id]));
      }
    } catch (err: any) {
      console.error('Error loading dimensions:', err);
      if (err.code !== '42P01') {
        showMessage('error', 'Failed to load dimensions');
      }
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setSaveMessage({ type, text });
    setTimeout(() => setSaveMessage(null), 3000);
  };

  const addDimension = () => {
    const newDimension: Dimension = {
      id: `temp-${Date.now()}`,
      name: 'New Analysis Dimension',
      description: 'Describe what this dimension analyzes',
      prompt_instructions: 'DIMENSION X: [NAME]\n- Add your analysis instructions here\n- Be specific about what to evaluate\n- Include concrete evaluation criteria',
      sort_order: dimensions.length + 1,
      is_enabled: true,
      is_default: false,
    };
    setDimensions([...dimensions, newDimension]);
    setExpandedDimensions(new Set([...expandedDimensions, newDimension.id]));
  };

  const updateDimension = (id: string, field: keyof Dimension, value: any) => {
    setDimensions(dims => dims.map(dim =>
      dim.id === id ? { ...dim, [field]: value } : dim
    ));
  };

  const moveDimension = (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === dimensions.length - 1)
    ) {
      return;
    }

    const newDimensions = [...dimensions];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    [newDimensions[index], newDimensions[targetIndex]] = [newDimensions[targetIndex], newDimensions[index]];

    newDimensions.forEach((dim, idx) => {
      dim.sort_order = idx + 1;
    });

    setDimensions(newDimensions);
  };

  const deleteDimension = async (id: string) => {
    const dimension = dimensions.find(d => d.id === id);

    if (dimension?.is_default) {
      showMessage('error', 'Cannot delete default dimensions');
      return;
    }

    if (!confirm('Are you sure you want to delete this dimension?')) {
      return;
    }

    try {
      if (!id.startsWith('temp-')) {
        const { error } = await supabase
          .from('ai_analyst_dimensions')
          .delete()
          .eq('id', id);

        if (error) throw error;
      }

      setDimensions(dims => dims.filter(d => d.id !== id));
      showMessage('success', 'Dimension deleted');
    } catch (err) {
      console.error('Error deleting dimension:', err);
      showMessage('error', 'Failed to delete dimension');
    }
  };

  const saveAllDimensions = async () => {
    setSaving(true);
    try {
      for (const dimension of dimensions) {
        if (dimension.id.startsWith('temp-')) {
          const { id, ...dimensionData } = dimension;
          const { error } = await supabase
            .from('ai_analyst_dimensions')
            .insert(dimensionData);

          if (error) throw error;
        } else {
          const { error } = await supabase
            .from('ai_analyst_dimensions')
            .update({
              name: dimension.name,
              description: dimension.description,
              prompt_instructions: dimension.prompt_instructions,
              sort_order: dimension.sort_order,
              is_enabled: dimension.is_enabled,
              updated_at: new Date().toISOString(),
            })
            .eq('id', dimension.id);

          if (error) throw error;
        }
      }

      await loadDimensions();
      showMessage('success', 'All dimensions saved successfully!');
    } catch (err) {
      console.error('Error saving dimensions:', err);
      showMessage('error', 'Failed to save dimensions');
    } finally {
      setSaving(false);
    }
  };

  const resetToDefaults = async () => {
    if (!confirm('Reset to default dimensions? This will remove all custom dimensions.')) {
      return;
    }

    try {
      const { error: deleteError } = await supabase
        .from('ai_analyst_dimensions')
        .delete()
        .eq('is_default', false);

      if (deleteError) throw deleteError;

      await loadDimensions();
      showMessage('success', 'Reset to default dimensions');
    } catch (err) {
      console.error('Error resetting dimensions:', err);
      showMessage('error', 'Failed to reset dimensions');
    }
  };

  const toggleExpanded = (id: string) => {
    const newExpanded = new Set(expandedDimensions);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedDimensions(newExpanded);
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="text-gray-600">Loading settings...</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">AI Analyst Configuration</h2>
            <p className="mt-1 text-gray-600">Customize the dimensional framework for AI-powered budget analysis</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={resetToDefaults}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Defaults
            </button>
            <button
              onClick={saveAllDimensions}
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className={`mb-6 p-4 rounded-lg flex items-center gap-2 ${
            saveMessage.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {saveMessage.type === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{saveMessage.text}</span>
          </div>
        )}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-900">
              <p className="font-medium mb-1">About Dimensional Analysis</p>
              <p>The AI analyst evaluates budget submissions across multiple dimensions. Each dimension focuses on a different aspect of feasibility. You can add custom dimensions, reorder them, or modify the analysis instructions to match your organization's specific needs.</p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Analysis Dimensions ({dimensions.filter(d => d.is_enabled).length} enabled)
          </h2>
          <button
            onClick={addDimension}
            className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Custom Dimension
          </button>
        </div>

        <div className="space-y-4">
          {dimensions.map((dimension, index) => (
            <div
              key={dimension.id}
              className={`bg-white rounded-lg border-2 transition-colors ${
                dimension.is_enabled ? 'border-gray-200' : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="p-4">
                <div className="flex items-start gap-4">
                  <div className="flex flex-col gap-1 pt-1">
                    <button
                      onClick={() => moveDimension(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <GripVertical className="w-4 h-4 text-gray-400" />
                    <button
                      onClick={() => moveDimension(index, 'down')}
                      disabled={index === dimensions.length - 1}
                      className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="flex items-center gap-2 pt-1">
                        <input
                          type="checkbox"
                          checked={dimension.is_enabled}
                          onChange={(e) => updateDimension(dimension.id, 'is_enabled', e.target.checked)}
                          className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <span className="text-xs text-gray-500">Enabled</span>
                      </div>

                      <div className="flex-1">
                        <input
                          type="text"
                          value={dimension.name}
                          onChange={(e) => updateDimension(dimension.id, 'name', e.target.value)}
                          className="w-full text-lg font-semibold text-gray-900 border-0 border-b-2 border-transparent hover:border-gray-300 focus:border-indigo-500 focus:ring-0 px-0 py-1"
                          placeholder="Dimension Name"
                        />
                        {dimension.is_default && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-medium rounded">
                            Default Dimension
                          </span>
                        )}
                      </div>

                      {!dimension.is_default && (
                        <button
                          onClick={() => deleteDimension(dimension.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <textarea
                      value={dimension.description}
                      onChange={(e) => updateDimension(dimension.id, 'description', e.target.value)}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm mb-3"
                      placeholder="Brief description of what this dimension analyzes..."
                    />

                    <button
                      onClick={() => toggleExpanded(dimension.id)}
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 mb-2"
                    >
                      {expandedDimensions.has(dimension.id) ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          Hide Analysis Instructions
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" />
                          Show Analysis Instructions
                        </>
                      )}
                    </button>

                    {expandedDimensions.has(dimension.id) && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Prompt Instructions for AI Analyst
                        </label>
                        <textarea
                          value={dimension.prompt_instructions}
                          onChange={(e) => updateDimension(dimension.id, 'prompt_instructions', e.target.value)}
                          rows={12}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-xs"
                          placeholder="Enter detailed instructions for how the AI should analyze this dimension..."
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          These instructions will be included in the AI prompt. Be specific about what to evaluate, what data to reference, and what outputs to generate.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Analysis Framework</h3>
          <p className="text-sm text-gray-600 mb-4">
            The AI Analyst will evaluate budget submissions using the following {dimensions.filter(d => d.is_enabled).length} active dimension{dimensions.filter(d => d.is_enabled).length !== 1 ? 's' : ''}:
          </p>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg p-6">
            <div className="space-y-4">
              {dimensions.filter(d => d.is_enabled).map((dimension, index) => (
                <div key={dimension.id} className="bg-white rounded-lg p-4 border border-indigo-100">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{dimension.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{dimension.description}</p>
                      <div className="bg-gray-50 rounded p-3 border border-gray-200">
                        <p className="text-xs font-medium text-gray-700 mb-2">Analysis Instructions:</p>
                        <pre className="text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed">
                          {dimension.prompt_instructions}
                        </pre>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {dimensions.filter(d => d.is_enabled).length === 0 && (
              <div className="text-center py-8">
                <AlertCircle className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
                <p className="text-indigo-900 font-medium">No dimensions enabled</p>
                <p className="text-indigo-700 text-sm mt-1">Enable at least one dimension to use the AI Analyst</p>
              </div>
            )}
          </div>
        </div>

        {dimensions.length === 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
            <AlertCircle className="w-12 h-12 text-orange-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Database Tables Not Set Up</h3>
            <p className="text-gray-600 mb-4">
              The AI Analyst configuration tables need to be created in the database.
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left max-w-2xl mx-auto">
              <p className="text-sm text-blue-900 font-medium mb-2">Migration Required:</p>
              <p className="text-sm text-blue-800 mb-3">
                The migration file exists at: <code className="bg-blue-100 px-2 py-1 rounded">supabase/migrations/20251020010000_create_ai_analyst_settings.sql</code>
              </p>
              <p className="text-sm text-blue-800 mb-2">This migration will create:</p>
              <ul className="text-sm text-blue-800 list-disc list-inside space-y-1 mb-3">
                <li>ai_analyst_dimensions table</li>
                <li>ai_analyst_config table</li>
                <li>3 default analysis dimensions (Quantitative Financial, Qualitative Narrative, KPI Evaluation)</li>
              </ul>
              <p className="text-sm text-blue-800">
                The Bolt MCP Supabase tools are currently experiencing issues. The migration needs to be applied through the Bolt system once the tools are operational.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
