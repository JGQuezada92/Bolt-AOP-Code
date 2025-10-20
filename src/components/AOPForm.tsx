import { useState, useEffect } from 'react';
import { Save, Send, ChevronRight, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import IntroductionTab from './aop-tabs/IntroductionTab';
import DivisionTab from './aop-tabs/DivisionTab';
import MetricsTab from './aop-tabs/MetricsTab';
import PriorYearTab from './aop-tabs/PriorYearTab';
import InitiativesTab from './aop-tabs/InitiativesTab';
import ResourcesTab from './aop-tabs/ResourcesTab';
import FilesTab from './aop-tabs/FilesTab';
import FAQsTab from './aop-tabs/FAQsTab';
import ActionsTab from './aop-tabs/ActionsTab';

type TabId = 'division' | 'introduction' | 'metrics' | 'prior-year' | 'initiatives' | 'resources' | 'files' | 'faqs' | 'actions';

interface Tab {
  id: TabId;
  label: string;
  component: React.ComponentType<any>;
}

const tabs: Tab[] = [
  { id: 'division', label: 'Division', component: DivisionTab },
  { id: 'introduction', label: 'Introduction', component: IntroductionTab },
  { id: 'metrics', label: 'Metrics', component: MetricsTab },
  { id: 'prior-year', label: 'Prior Year', component: PriorYearTab },
  { id: 'initiatives', label: 'Initiatives', component: InitiativesTab },
  { id: 'resources', label: 'Resources', component: ResourcesTab },
  { id: 'files', label: 'Files', component: FilesTab },
  { id: 'faqs', label: 'FAQs', component: FAQsTab },
  { id: 'actions', label: 'Actions', component: ActionsTab },
];

interface AOPFormProps {
  divisionId?: string;
  onBack?: () => void;
}

export default function AOPForm({ divisionId, onBack }: AOPFormProps) {
  const [activeTab, setActiveTab] = useState<TabId>('division');
  const [aopId] = useState<string>('temp-id');
  const [status, setStatus] = useState<'draft' | 'submitted'>('draft');
  const [divisionName, setDivisionName] = useState<string>('');

  const [completions, setCompletions] = useState<Record<string, { completionPercentage: number; status: 'red' | 'amber' | 'green' }>>({
    'division': { completionPercentage: 80, status: 'green' },
    'introduction': { completionPercentage: 40, status: 'amber' },
    'metrics': { completionPercentage: 25, status: 'red' },
    'prior-year': { completionPercentage: 83, status: 'green' },
    'initiatives': { completionPercentage: 60, status: 'amber' },
    'resources': { completionPercentage: 14, status: 'red' },
    'files': { completionPercentage: 100, status: 'green' },
    'faqs': { completionPercentage: 50, status: 'amber' },
  });

  useEffect(() => {
    if (divisionId) {
      loadDivisionData();
    }
  }, [divisionId]);

  const loadDivisionData = async () => {
    if (!divisionId) return;

    try {
      const { data, error } = await supabase
        .from('divisions')
        .select('name')
        .eq('id', divisionId)
        .single();

      if (error) throw error;
      if (data) setDivisionName(data.name);
    } catch (err) {
      console.error('Error loading division:', err);
    }
  };

  const updateCompletion = (tabName: string, completedFields: number, requiredFields: number) => {
    const percentage = requiredFields > 0 ? Math.round((completedFields / requiredFields) * 100) : 0;
    const status = percentage >= 67 ? 'green' : percentage >= 34 ? 'amber' : 'red';

    setCompletions(prev => ({
      ...prev,
      [tabName]: { completionPercentage: percentage, status }
    }));
  };

  const ActiveTabComponent = tabs.find(t => t.id === activeTab)?.component;

  const handleSaveDraft = async () => {
    console.log('Saving draft...');
  };

  const handleSubmit = async () => {
    console.log('Submitting AOP...');
    setStatus('submitted');
  };

  const currentTabIndex = tabs.findIndex(t => t.id === activeTab);
  const isLastTab = currentTabIndex === tabs.length - 1;
  const nextTab = tabs[currentTabIndex + 1];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {divisionId && onBack && (
                <button
                  onClick={onBack}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
              )}
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                  {divisionName ? `${divisionName} - AOP` : 'Annual Operating Plan'}
                </h1>
                <p className="text-sm text-gray-600 mt-1">FY 2026 Budget Submission</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                status === 'draft'
                  ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {status === 'draft' ? 'Draft' : 'Submitted'}
              </span>
              <button
                onClick={handleSaveDraft}
                disabled={status === 'submitted'}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </button>
              {isLastTab && status === 'draft' && (
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  Submit AOP
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto overflow-y-visible pb-1">
            {tabs.map((tab) => {
              const completion = completions[tab.id];
              const showStatus = tab.id !== 'actions' && completion;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-teal-600 text-teal-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {showStatus && (
                      <div className="relative group">
                        <div className={`w-3 h-3 rounded-full transition-all ${
                          completion.status === 'green'
                            ? 'bg-green-500'
                            : completion.status === 'amber'
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`} />
                        <div className="fixed mt-[-45px] px-3 py-1.5 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-lg">
                          {completion.completionPercentage}% complete
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900" />
                        </div>
                      </div>
                    )}
                    {tab.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          {ActiveTabComponent && (
            activeTab === 'actions' ? (
              <ActiveTabComponent aopId={aopId} disabled={status === 'submitted'} completions={completions} />
            ) : (
              <ActiveTabComponent
                aopId={aopId}
                disabled={status === 'submitted'}
                onCompletionChange={(completed: number, required: number) => updateCompletion(activeTab, completed, required)}
              />
            )
          )}
        </div>

        {/* Navigation Footer */}
        {!isLastTab && (
          <div className="mt-6 flex justify-end">
            <button
              onClick={() => setActiveTab(nextTab.id)}
              className="px-6 py-2.5 text-sm font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-2 transition-colors"
            >
              Continue to {nextTab.label}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
