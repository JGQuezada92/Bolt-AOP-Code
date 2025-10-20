import { useState } from 'react';
import { LayoutDashboard, FileText, ClipboardCheck, FolderKanban, Settings, HelpCircle, User, Layers, Brain } from 'lucide-react';
import ComingSoon from './components/ComingSoon';
import AOPForm from './components/AOPForm';
import MasterAOP from './components/MasterAOP';
import AIAnalystDashboard from './components/AIAnalystDashboard';
import SettingsDashboard from './components/Settings';

interface NavItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const mainNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'master-aop', label: 'Master AOP', icon: Layers },
  { id: 'aop', label: 'AOP', icon: FileText },
  { id: 'ai-analyst', label: 'AI Analyst', icon: Brain },
  { id: 'review', label: 'Review', icon: ClipboardCheck },
  { id: 'master-hub', label: 'Master Hub', icon: FolderKanban },
];

const bottomNavItems: NavItem[] = [
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help', icon: HelpCircle },
  { id: 'profile', label: 'Profile', icon: User },
];

function App() {
  const [activeNav, setActiveNav] = useState<string>('dashboard');
  const [selectedDivisionId, setSelectedDivisionId] = useState<string | null>(null);

  const handleDivisionSelect = (divisionId: string) => {
    setSelectedDivisionId(divisionId);
    setActiveNav('aop');
  };

  const handleBackToMasterAOP = () => {
    setSelectedDivisionId(null);
    setActiveNav('master-aop');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-16 bg-white border-r border-gray-200 flex flex-col items-center py-6">
        {/* Logo */}
        <div className="mb-8">
          <div className="w-8 h-8 bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">P</span>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 flex flex-col gap-4 w-full px-2">
          {mainNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full h-12 flex items-center justify-center rounded-lg transition-colors ${
                    activeNav === item.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
                {/* Tooltip */}
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50">
                  {item.label}
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Bottom Navigation */}
        <nav className="flex flex-col gap-4 w-full px-2 mt-auto">
          {bottomNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.id} className="relative group">
                <button
                  onClick={() => setActiveNav(item.id)}
                  className={`w-full h-12 flex items-center justify-center rounded-lg transition-colors ${
                    activeNav === item.id
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
                {/* Tooltip */}
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50">
                  {item.label}
                  <div className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-gray-900"></div>
                </div>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1">
        {activeNav === 'aop' ? (
          <AOPForm
            divisionId={selectedDivisionId || undefined}
            onBack={selectedDivisionId ? handleBackToMasterAOP : undefined}
          />
        ) : activeNav === 'master-aop' ? (
          <MasterAOP onDivisionSelect={handleDivisionSelect} />
        ) : activeNav === 'ai-analyst' ? (
          <AIAnalystDashboard />
        ) : activeNav === 'settings' ? (
          <SettingsDashboard />
        ) : (
          <ComingSoon activeSection={activeNav} />
        )}
      </main>
    </div>
  );
}

export default App;
