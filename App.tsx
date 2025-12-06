
import React from 'react';
import { Sidebar } from './components/Sidebar';
import { MobileNavbar } from './components/MobileNavbar';
import { Header } from './components/Header';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardView } from './views/DashboardView';
import { PlannerView } from './views/PlannerView';
import { AnalyticsView } from './views/AnalyticsView';
import { SettingsView } from './views/SettingsView';
import { FlowchartView } from './views/FlowchartView';

const MainContent: React.FC = () => {
  const { currentView } = useApp();

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <DashboardView />;
      case 'planner': return <PlannerView />;
      case 'analytics': return <AnalyticsView />;
      case 'settings': return <SettingsView />;
      case 'flowchart': return <FlowchartView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-nexus-dark text-gray-300 font-sans selection:bg-nexus-primary selection:text-nexus-dark">
      <Sidebar />
      
      <div className="flex flex-col min-h-screen transition-all duration-300 ml-0 md:ml-20 lg:ml-64">
        <Header />
        
        {/* Adicionado pb-24 no mobile para não esconder conteúdo atrás da navbar */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto pb-24 md:pb-8">
          <div className="max-w-7xl mx-auto">
            {renderView()}
          </div>
        </main>

        <footer className="hidden md:flex h-12 border-t border-nexus-border items-center justify-between px-8 text-xs text-gray-600 bg-nexus-dark">
            <span>© 2024 TIRANO SYSTEMS. Todos os sistemas nominais.</span>
            <div className="flex gap-4">
                <span className="hover:text-nexus-primary cursor-pointer transition-colors">Privacidade</span>
                <span className="hover:text-nexus-primary cursor-pointer transition-colors">Termos</span>
                <span className="font-mono text-nexus-primary/50">v2.6.0-mobile</span>
            </div>
        </footer>
      </div>
      
      <MobileNavbar />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
};

export default App;
