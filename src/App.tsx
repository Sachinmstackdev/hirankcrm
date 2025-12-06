import { useState } from 'react';
import { Calendar, Target, Building2, Menu, X } from 'lucide-react';
import { NicheList } from './components/NicheList';
import { NicheDashboard } from './components/NicheDashboard';
import { GlobalFollowUpsView } from './components/GlobalFollowUpsView';
import { GoalsView } from './components/GoalsView';
import { Niche } from './services/nicheService';

type GlobalView = 'niches' | 'followups' | 'goals';

function App() {
  const [selectedNiche, setSelectedNiche] = useState<Niche | null>(null);
  const [globalView, setGlobalView] = useState<GlobalView>('niches');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? 'w-64' : 'w-0'
        } flex-shrink-0 shadow-xl bg-gray-900 transition-all duration-300 ease-in-out overflow-hidden relative`}
      >
        {sidebarOpen && (
          <NicheList
            onSelectNiche={(niche) => {
              setSelectedNiche(niche);
              setGlobalView('niches');
            }}
            selectedNicheId={selectedNiche?.id || null}
          />
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navigation */}
        <div className="bg-white border-b border-gray-200 px-6">
          <div className="flex items-center gap-4">
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
            >
              {sidebarOpen ? (
                <X className="w-5 h-5 text-gray-600" />
              ) : (
                <Menu className="w-5 h-5 text-gray-600" />
              )}
            </button>
            <div className="flex items-center gap-1">
            <button
              onClick={() => {
                setGlobalView('niches');
                setSelectedNiche(null);
              }}
              className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
                globalView === 'niches'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Niches
            </button>
            <button
              onClick={() => {
                setGlobalView('followups');
                setSelectedNiche(null);
              }}
              className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
                globalView === 'followups'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Follow-Ups
            </button>
            <button
              onClick={() => {
                setGlobalView('goals');
                setSelectedNiche(null);
              }}
              className={`px-4 py-3 font-medium text-sm transition-colors border-b-2 flex items-center gap-2 ${
                globalView === 'goals'
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              <Target className="w-4 h-4" />
              Goals
            </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {globalView === 'followups' ? (
            <GlobalFollowUpsView />
          ) : globalView === 'goals' ? (
            <GoalsView />
          ) : selectedNiche ? (
          <NicheDashboard niche={selectedNiche} />
        ) : (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Welcome to HiRank CRM
              </h2>
              <p className="text-gray-600 mb-6">
                Select a niche from the sidebar or create a new one to get started
              </p>
              <div className="text-sm text-gray-500 max-w-md mx-auto">
                <p className="mb-2">
                  HiRank CRM is a fully dynamic CRM system that adapts to your business needs.
                </p>
                <p>
                  Create unlimited niches, sheets, and custom fields to track anything you need.
                </p>
              </div>
            </div>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

export default App;
