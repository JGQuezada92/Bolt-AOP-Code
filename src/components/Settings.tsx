import { useState } from 'react';
import { User, Shield, Bell, Palette, Brain } from 'lucide-react';
import AIAnalystSettings from './AIAnalystSettings';

type SettingsSection = 'general' | 'account' | 'privacy' | 'ai-analyst';

interface SettingsSectionItem {
  id: SettingsSection;
  label: string;
  icon: typeof User;
}

const settingsSections: SettingsSectionItem[] = [
  { id: 'general', label: 'General', icon: Palette },
  { id: 'account', label: 'Account', icon: User },
  { id: 'privacy', label: 'Privacy', icon: Shield },
  { id: 'ai-analyst', label: 'AI Analyst Configuration', icon: Brain },
];

export default function Settings() {
  const [activeSection, setActiveSection] = useState<SettingsSection>('ai-analyst');

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;

              return (
                <li key={section.id}>
                  <button
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      isActive
                        ? 'bg-gray-100 text-gray-900 font-medium'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-600' : 'text-gray-400'}`} />
                    <span>{section.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto">
        {activeSection === 'ai-analyst' && <AIAnalystSettings />}
        {activeSection === 'general' && <ComingSoonSection title="General" />}
        {activeSection === 'account' && <ComingSoonSection title="Account" />}
        {activeSection === 'privacy' && <ComingSoonSection title="Privacy" />}
      </main>
    </div>
  );
}

function ComingSoonSection({ title }: { title: string }) {
  return (
    <div className="p-8">
      <div className="max-w-4xl">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">This section is coming soon.</p>
      </div>
    </div>
  );
}
