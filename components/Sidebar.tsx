
import React, { useState } from 'react';
import { LayoutDashboard, Calendar, PieChart, Settings, LogOut, Power, Workflow } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ViewType } from '../types';

export const Sidebar: React.FC = () => {
  const { currentView, setCurrentView, logout } = useApp();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const menuItems: { icon: any, label: string, id: ViewType }[] = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: Calendar, label: 'Planner', id: 'planner' },
    { icon: Workflow, label: 'Fluxo Tático', id: 'flowchart' },
    { icon: PieChart, label: 'Analytics', id: 'analytics' },
    { icon: Settings, label: 'Configurações', id: 'settings' },
  ];

  const handleLogout = () => {
      setIsLoggingOut(true);
      setTimeout(() => {
          logout();
      }, 1500); // 1.5s delay for animation
  };

  if (isLoggingOut) {
      return (
          <div className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center animate-fadeIn">
              <Power size={64} className="text-nexus-primary animate-pulse mb-4" />
              <h2 className="text-2xl font-mono text-white tracking-widest uppercase">Encerrando Sistema</h2>
              <div className="w-64 h-1 bg-gray-800 rounded mt-4 overflow-hidden">
                  <div className="h-full bg-nexus-primary w-full animate-[slideUp_1.5s_ease-out]"></div>
              </div>
          </div>
      );
  }

  return (
    <aside className="hidden md:flex flex-col w-20 lg:w-64 h-screen bg-nexus-dark border-r border-nexus-border fixed left-0 top-0 z-50 transition-all duration-300">
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-8 border-b border-nexus-border">
        <div className="w-8 h-8 bg-nexus-primary rounded-sm flex items-center justify-center text-nexus-dark font-bold text-xl shadow-[0_0_10px_rgb(var(--color-primary))] animate-pulse">
          T
        </div>
        <span className="ml-3 font-bold text-lg hidden lg:block tracking-widest text-white animate-slide-up">TIRANO</span>
      </div>

      <nav className="flex-1 py-8 flex flex-col gap-2 px-2 lg:px-4">
        {menuItems.map((item, idx) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`flex items-center justify-center lg:justify-start w-full p-3 rounded-md transition-all duration-300 group relative overflow-hidden animate-slide-up
                ${isActive 
                  ? 'bg-nexus-primaryDim text-nexus-primary border border-nexus-primary/20' 
                  : 'text-gray-500 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <item.icon size={20} className={`relative z-10 transition-transform duration-300 group-hover:scale-110 ${isActive ? 'text-nexus-primary' : 'text-gray-500 group-hover:text-white'}`} />
              <span className={`relative z-10 ml-3 text-sm font-medium hidden lg:block ${isActive ? 'text-nexus-primary' : 'group-hover:text-white transition-colors'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-nexus-primary hidden lg:block shadow-[0_0_8px_rgb(var(--color-primary))] animate-pulse"></div>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-nexus-border">
        <button 
            onClick={handleLogout}
            className="flex items-center justify-center lg:justify-start w-full p-3 text-gray-500 hover:text-red-400 hover:bg-red-500/5 rounded-md transition-all duration-300 group"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="ml-3 text-sm font-medium hidden lg:block">Sair</span>
        </button>
      </div>
    </aside>
  );
};
