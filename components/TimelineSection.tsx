import React from 'react';
import { Card } from './Card';
import { Project } from '../types';
import { Clock, AlertCircle, CheckCircle2, ListTodo, Circle, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface TimelineSectionProps {
  projects: Project[];
}

const getStatusColor = (status: Project['status']) => {
  switch (status) {
    case 'Em Andamento': return 'text-nexus-primary';
    case 'Em Risco': return 'text-orange-500';
    case 'Atrasado': return 'text-red-500';
    case 'Concluído': return 'text-green-500';
    case 'Backlog': return 'text-gray-500';
    default: return 'text-gray-500';
  }
};

const getProgressBarColor = (status: Project['status']) => {
    switch (status) {
      case 'Em Andamento': return 'bg-nexus-primary';
      case 'Em Risco': return 'bg-orange-500';
      case 'Atrasado': return 'bg-red-500';
      case 'Concluído': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

const getIcon = (status: Project['status']) => {
  switch (status) {
    case 'Concluído': return <CheckCircle2 size={16} />;
    case 'Atrasado':
    case 'Em Risco': return <AlertCircle size={16} />;
    case 'Backlog': return <ListTodo size={16} />;
    default: return <Clock size={16} />;
  }
}

export const TimelineSection: React.FC<TimelineSectionProps> = ({ projects }) => {
  const { updateProjectStatus } = useApp();
  // Mostrar apenas 5 projetos na timeline para não poluir
  const displayProjects = projects.slice(0, 5);

  return (
    <Card title="Roadmap Estratégico" className="h-full">
      <div className="space-y-6">
        {displayProjects.map((project, idx) => (
          <div key={project.id} className="relative group">
            {/* Timeline connector line */}
            {idx !== displayProjects.length - 1 && (
               <div className="absolute left-[19px] top-8 bottom-[-24px] w-[1px] bg-nexus-border group-hover:bg-nexus-border/80 transition-colors"></div>
            )}
            
            <div className="flex items-start gap-4">
               {/* Status Icon */}
               <div className={`mt-1 z-10 bg-nexus-card border border-nexus-border p-1 rounded-full ${getStatusColor(project.status)}`}>
                 {getIcon(project.status)}
               </div>

               <div className="flex-1">
                 <div className="flex justify-between items-center mb-1">
                   <h4 className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{project.name}</h4>
                   <div className="flex items-center gap-3">
                       <span className={`text-xs font-mono px-2 py-0.5 rounded border border-nexus-border/50 ${getStatusColor(project.status)} bg-opacity-10 bg-gray-800`}>
                            {project.status}
                       </span>
                       
                       {/* Botão Quick Action na Timeline */}
                        <button
                            onClick={() => updateProjectStatus(project.id, 'Concluído')}
                            className={`transition-colors ${
                                project.status === 'Concluído' 
                                ? 'text-green-500 cursor-default' 
                                : 'text-gray-600 hover:text-green-500'
                            }`}
                            title={project.status === 'Concluído' ? 'Concluído' : 'Marcar como Concluído'}
                            disabled={project.status === 'Concluído'}
                        >
                            {project.status === 'Concluído' ? <CheckCircle size={16} fill="currentColor" className="text-nexus-dark" /> : <Circle size={16} />}
                        </button>
                   </div>
                 </div>
                 
                 <div className="flex justify-between text-xs text-gray-500 mb-2">
                   <span>Responsável: {project.owner}</span>
                   <span className="font-mono">Prazo: {project.dueDate}</span>
                 </div>

                 {/* Progress Bar */}
                 <div className="w-full bg-nexus-dark rounded-full h-1.5 overflow-hidden border border-nexus-border/30">
                   <div 
                     className={`h-full rounded-full transition-all duration-1000 ${getProgressBarColor(project.status)}`} 
                     style={{ width: `${project.progress}%` }}
                   ></div>
                 </div>
               </div>
            </div>
          </div>
        ))}
        
        {projects.length === 0 && (
            <div className="text-center py-8 text-gray-600 text-xs">
                Nenhum protocolo ativo. Inicie um novo no Quadro Tático.
            </div>
        )}
      </div>
    </Card>
  );
};