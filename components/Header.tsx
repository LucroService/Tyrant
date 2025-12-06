
import React, { useState } from 'react';
import { Bell, Search, Zap, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Header: React.FC = () => {
  const { currentView, startDate, notifications, userProfileImage, operatorName } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);

  // Cálculo de dias desde o início
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

  const getTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Central de Comando';
      case 'planner': return 'Tabela Tática';
      case 'analytics': return 'Performance';
      case 'settings': return 'Configurações';
      case 'flowchart': return 'Fluxo Estratégico';
      default: return 'TIRANO';
    }
  };

  return (
    <header className="h-16 md:h-20 bg-nexus-dark/95 backdrop-blur-md border-b border-nexus-border flex items-center justify-between px-4 md:px-6 relative z-40 ml-0 md:ml-20 lg:ml-64 transition-all duration-300">
      <div className="flex flex-col justify-center animate-slide-up">
        <div className="flex items-center gap-2 md:gap-3">
            <h1 className="text-lg md:text-2xl font-bold text-white tracking-widest uppercase font-mono">TIRANO</h1>
            <div className="hidden md:block px-2 py-0.5 rounded text-[10px] font-bold bg-nexus-primary text-nexus-dark border border-nexus-primary animate-pulse">
                ONLINE
            </div>
        </div>
        <div className="flex items-center gap-2 mt-0.5 md:mt-1">
            <span className="text-[10px] md:text-xs text-gray-500 font-mono uppercase truncate max-w-[120px] md:max-w-none">{getTitle()}</span>
            <span className="text-gray-600">|</span>
            <span className="text-[10px] md:text-xs font-mono text-nexus-primary font-bold">DIA {diffDays}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-6 animate-slide-up stagger-1">
        <div className="hidden md:flex items-center bg-nexus-card border border-nexus-border rounded-full px-4 py-2 w-64 focus-within:border-nexus-primary/50 transition-all duration-300 hover:border-gray-600">
          <Search size={16} className="text-gray-500" />
          <input 
            type="text" 
            placeholder="Buscar comando..." 
            className="bg-transparent border-none outline-none text-sm ml-2 text-gray-300 w-full placeholder-gray-600 focus:ring-0"
          />
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="relative">
            <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative text-gray-400 hover:text-nexus-primary transition-colors p-1.5 md:p-2 rounded-full hover:bg-white/5 active:scale-95"
            >
                <Bell size={20} />
                {notifications.length > 0 && (
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_5px_rgba(239,68,68,0.8)] animate-pulse"></span>
                )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
                <>
                <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)}></div>
                <div className="absolute right-0 top-12 w-72 md:w-80 bg-[#0a0a0a] border border-nexus-border rounded-lg shadow-2xl z-50 animate-scale-in overflow-hidden origin-top-right">
                    <div className="p-3 border-b border-nexus-border bg-nexus-card/50 flex justify-between items-center">
                        <h4 className="text-xs font-bold text-gray-300 uppercase">Notificações do Sistema</h4>
                        <span className="text-[10px] text-nexus-primary">{notifications.length} NOVAS</span>
                    </div>
                    <div className="max-h-64 overflow-y-auto custom-scrollbar">
                        {notifications.length === 0 ? (
                            <div className="p-6 text-center text-gray-500 text-xs flex flex-col items-center gap-2">
                                <Bell size={24} className="opacity-20" />
                                Nenhum alerta crítico.
                            </div>
                        ) : (
                            notifications.map((note, idx) => (
                                <div key={note.id} className="p-3 border-b border-nexus-border/50 hover:bg-white/5 flex gap-3 animate-slide-up" style={{ animationDelay: `${idx * 50}ms` }}>
                                    <AlertCircle size={16} className="text-red-500 mt-1 shrink-0" />
                                    <div>
                                        <p className="text-xs text-gray-200 leading-snug">{note.message}</p>
                                        <span className="text-[10px] text-gray-500 mt-1 block font-mono">{note.date}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
                </>
            )}
          </div>

          <div className="h-8 w-8 md:h-9 md:w-9 rounded-full bg-gradient-to-br from-gray-800 to-black border border-nexus-border flex items-center justify-center overflow-hidden cursor-pointer hover:border-nexus-primary transition-all shadow-lg group hover:scale-110 active:scale-95 duration-300">
            {userProfileImage ? (
                <img src={userProfileImage} alt="User" className="w-full h-full object-cover" />
            ) : (
                <div className="text-xs font-bold text-nexus-primary flex items-center justify-center w-full h-full bg-nexus-primaryDim">
                    {operatorName.charAt(0).toUpperCase()}
                </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
