import { useState, useEffect } from 'react';
import { CheckCircle, AlertCircle, Send, Save, Download, FileText } from 'lucide-react';

interface ActionsTabProps {
  aopId: string;
  disabled?: boolean;
  completions: Record<string, { completionPercentage: number; status: 'red' | 'amber' | 'green' }>;
}

export default function ActionsTab({ aopId, disabled = false, completions }: ActionsTabProps) {
  const [overallCompletion, setOverallCompletion] = useState(0);
  const [isReadyToSubmit, setIsReadyToSubmit] = useState(false);

  useEffect(() => {
    calculateOverallCompletion();
  }, [completions]);

  const calculateOverallCompletion = () => {
    const tabs = Object.values(completions);
    if (tabs.length === 0) {
      setOverallCompletion(0);
      setIsReadyToSubmit(false);
      return;
    }

    const total = tabs.reduce((sum, tab) => sum + tab.completionPercentage, 0);
    const average = Math.round(total / tabs.length);
    setOverallCompletion(average);
    setIsReadyToSubmit(average >= 80);
  };

  const tabLabels: Record<string, string> = {
    division: 'Division',
    introduction: 'Introduction',
    metrics: 'Metrics',
    'prior-year': 'Prior Year',
    initiatives: 'Initiatives',
    resources: 'Resources',
    files: 'Files',
    faqs: 'FAQs',
  };

  const getStatusIcon = (status: 'red' | 'amber' | 'green') => {
    if (status === 'green') {
      return <CheckCircle className="w-5 h-5 text-green-600" />;
    }
    return <AlertCircle className="w-5 h-5 text-amber-600" />;
  };

  const incompleteTabs = Object.entries(completions)
    .filter(([_, data]) => data.completionPercentage < 100)
    .sort((a, b) => a[1].completionPercentage - b[1].completionPercentage);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900">Actions & Summary</h2>
        <p className="text-sm text-gray-600 mt-1">
          Review your AOP completion status and take final actions before submission.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-teal-50 to-blue-50 rounded-lg p-6 border border-teal-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Overall Completion</h3>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              overallCompletion >= 67
                ? 'bg-green-100 text-green-700'
                : overallCompletion >= 34
                ? 'bg-amber-100 text-amber-700'
                : 'bg-red-100 text-red-700'
            }`}>
              {overallCompletion >= 67 ? 'On Track' : overallCompletion >= 34 ? 'In Progress' : 'Needs Attention'}
            </div>
          </div>
          <div className="flex items-end gap-3">
            <div className="text-5xl font-bold text-gray-900">{overallCompletion}%</div>
            <div className="text-sm text-gray-600 mb-2">complete</div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all ${
                overallCompletion >= 67
                  ? 'bg-green-500'
                  : overallCompletion >= 34
                  ? 'bg-amber-500'
                  : 'bg-red-500'
              }`}
              style={{ width: `${overallCompletion}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Submission Status</h3>
          {isReadyToSubmit ? (
            <div className="flex items-start gap-3">
              <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Ready to Submit</p>
                <p className="text-sm text-gray-600 mt-1">
                  Your AOP has reached the minimum completion threshold and is ready for submission.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-amber-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-900">Not Ready Yet</p>
                <p className="text-sm text-gray-600 mt-1">
                  Complete at least 80% of all sections before submission. You're currently at {overallCompletion}%.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mb-8">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Section Status</h3>
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {Object.entries(completions).map(([tabId, data]) => (
              <div key={tabId} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    {getStatusIcon(data.status)}
                    <span className="text-sm font-medium text-gray-900">
                      {tabLabels[tabId] || tabId}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          data.status === 'green'
                            ? 'bg-green-500'
                            : data.status === 'amber'
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${data.completionPercentage}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-12 text-right">
                      {data.completionPercentage}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {incompleteTabs.length > 0 && (
        <div className="mb-8 p-5 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-amber-900 mb-2">Incomplete Sections</h4>
              <p className="text-sm text-amber-800 mb-3">
                The following sections need more information:
              </p>
              <ul className="space-y-1">
                {incompleteTabs.slice(0, 5).map(([tabId, data]) => (
                  <li key={tabId} className="text-sm text-amber-800">
                    • <span className="font-medium">{tabLabels[tabId]}</span> - {data.completionPercentage}% complete
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-base font-semibold text-gray-900">Available Actions</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            disabled={disabled}
            className="flex items-center gap-3 p-4 bg-white border-2 border-gray-300 rounded-lg hover:border-teal-500 hover:bg-teal-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-teal-100 transition-colors">
              <Save className="w-5 h-5 text-gray-600 group-hover:text-teal-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-900">Save Draft</p>
              <p className="text-xs text-gray-600">Save your progress and continue later</p>
            </div>
          </button>

          <button
            disabled={disabled}
            className="flex items-center gap-3 p-4 bg-white border-2 border-gray-300 rounded-lg hover:border-teal-500 hover:bg-teal-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-teal-100 transition-colors">
              <Download className="w-5 h-5 text-gray-600 group-hover:text-teal-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-900">Export PDF</p>
              <p className="text-xs text-gray-600">Download a PDF copy of your AOP</p>
            </div>
          </button>

          <button
            disabled={disabled}
            className="flex items-center gap-3 p-4 bg-white border-2 border-gray-300 rounded-lg hover:border-teal-500 hover:bg-teal-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center group-hover:bg-teal-100 transition-colors">
              <FileText className="w-5 h-5 text-gray-600 group-hover:text-teal-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-900">Preview</p>
              <p className="text-xs text-gray-600">Review your complete submission</p>
            </div>
          </button>

          <button
            disabled={disabled || !isReadyToSubmit}
            className="flex items-center gap-3 p-4 bg-gradient-to-r from-teal-600 to-teal-700 border-2 border-teal-600 rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:from-gray-300 disabled:to-gray-300 disabled:border-gray-300 group"
          >
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-white">Submit AOP</p>
              <p className="text-xs text-teal-100">
                {isReadyToSubmit ? 'Submit for review' : 'Complete 80% to enable'}
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
