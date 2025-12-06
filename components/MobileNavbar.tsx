
import React from 'react';
import { LayoutDashboard, Calendar, PieChart, Settings, Workflow } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewType } from '../types';

export const MobileNavbar: React.FC = () => {
  const { currentView, setCurrentView } = useApp();

  const menuItems: { icon: any, label: string, id: ViewType }[] = [
    { icon: LayoutDashboard, label: 'Dash', id: 'dashboard' },
    { icon: Calendar, label: 'Tática', id: 'planner' },
    { icon: Workflow, label: 'Fluxo', id: 'flowchart' },
    { icon: PieChart, label: 'Dados', id: 'analytics' },
    { icon: Settings, label: 'Config', id: 'settings' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-nexus-dark/90 backdrop-blur-xl border-t border-nexus-border md:hidden z-50 px-6 pb-safe">
      <div className="flex justify-between items-center h-full">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className="relative flex flex-col items-center justify-center w-10 h-full group"
            >
              {/* Active Indicator Top */}
              {isActive && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-6 h-0.5 bg-nexus-primary shadow-[0_0_10px_rgb(var(--color-primary))]"></div>
              )}
              
              <div className={`transition-all duration-300 ${isActive ? 'text-nexus-primary transform -translate-y-1' : 'text-gray-500'}`}>
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              
              <span className={`text-[9px] font-medium mt-1 ${isActive ? 'text-nexus-primary' : 'text-gray-600'}`}>
                {item.label}
              </span>

              {/* Active Glow Background */}
              {isActive && (
                  <div className="absolute inset-0 bg-nexus-primary/5 rounded-full blur-xl -z-10"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
