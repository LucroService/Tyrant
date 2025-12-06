import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, action }) => {
  return (
    <div className={`bg-nexus-card border border-nexus-border rounded-lg overflow-hidden backdrop-blur-sm relative group hover:border-nexus-primary/20 transition-colors duration-500 flex flex-col ${className}`}>
      {(title || action) && (
        <div className="flex justify-between items-center px-6 py-4 border-b border-nexus-border/50 shrink-0">
          {title && <h3 className="text-sm font-semibold tracking-wider text-gray-400 uppercase font-mono">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      {/* 
        Alteração Crítica: 
        'flex-1' força este div a ocupar todo o espaço restante se o Card tiver altura fixa.
        'min-h-0' permite que o scroll ou gráficos funcionem corretamente dentro de flex items.
        'relative' ajuda no posicionamento.
      */}
      <div className="p-6 flex-1 min-h-0 relative flex flex-col">
        {children}
      </div>
      {/* Decorative corner accent */}
      <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-nexus-primary opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
    </div>
  );
};