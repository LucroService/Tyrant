import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Project } from '../types';
import { ArrowRight, Plus, MoreVertical, CheckCircle, Circle, Trash2 } from 'lucide-react';
import { ProjectModal } from '../components/ProjectModal';

const Column: React.FC<{ 
  title: string; 
  projects: Project[]; 
  onMove: (id: string, status: Project['status']) => void;
  nextStatus?: Project['status'];
  onCardClick: (project: Project) => void;
  onDelete: (id: string) => void;
}> = ({ title, projects, onMove, nextStatus, onCardClick, onDelete }) => (
  <div className="flex-1 min-w-[300px] bg-nexus-card/50 rounded-lg p-4 border border-nexus-border flex flex-col h-full">
    <div className="flex justify-between items-center mb-4 pb-2 border-b border-nexus-border">
        <h3 className="font-semibold text-gray-200">{title}</h3>
        <span className="text-xs bg-nexus-dark px-2 py-1 rounded text-gray-500 border border-nexus-border">{projects.length}</span>
    </div>
    
    <div className="flex-1 space-y-3 overflow-y-auto pr-1">
      {projects.map(p => (
        <div 
          key={p.id} 
          onClick={() => onCardClick(p)}
          className="bg-nexus-dark border border-nexus-border p-3 rounded hover:border-nexus-primary/30 transition-all duration-300 group cursor-pointer hover:bg-white/5 hover:shadow-[0_0_15px_rgba(var(--color-primary),0.05)] relative"
        >
            <div className="flex justify-between items-start mb-2">
                <span className={`text-[10px] px-1.5 py-0.5 rounded border ${
                    p.priority === 'Alta' ? 'border-red-500/20 text-red-500 bg-red-500/5' : 
                    p.priority === 'Média' ? 'border-yellow-500/20 text-yellow-500 bg-yellow-500/5' : 
                    'border-blue-500/20 text-blue-500 bg-blue-500/5'
                }`}>
                    {p.priority}
                </span>
                
                <div className="flex items-center gap-2 z-10">
                    {/* Botão de Excluir Rápido */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            // Usando confirm padrão aqui pois é uma ação rápida, ou podemos fazer algo mais elaborado
                            // Mas para o planner card, o padrão é mais seguro sem ocupar espaço
                            if (window.confirm('Eliminar esta tarefa?')) {
                                onDelete(p.id);
                            }
                        }}
                        className="p-1 rounded-full text-gray-600 hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100"
                        title="Eliminar"
                    >
                        <Trash2 size={16} />
                    </button>

                    {/* Botão de Conclusão Rápida */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onMove(p.id, 'Concluído');
                        }}
                        className={`p-1 rounded-full transition-colors ${
                            p.status === 'Concluído' 
                            ? 'text-green-500 hover:text-green-400' 
                            : 'text-gray-600 hover:text-green-500 hover:bg-green-500/10'
                        }`}
                        title={p.status === 'Concluído' ? 'Tarefa Concluída' : 'Marcar como Concluído'}
                    >
                        {p.status === 'Concluído' ? <CheckCircle size={18} fill="currentColor" className="text-nexus-dark" /> : <Circle size={18} />}
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-start">
               <h4 className="text-sm font-medium text-white mb-2 pr-6">{p.name}</h4>
            </div>
             <span className="text-[10px] text-gray-500 block mb-2">{p.dueDate}</span>
            
            <div className="flex items-center justify-between mt-3">
                <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-gray-700 border border-nexus-dark flex items-center justify-center text-[10px] text-white">
                        {p.owner.substring(0,2).toUpperCase()}
                    </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="w-16 h-1 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-nexus-primary shadow-[0_0_5px_rgb(var(--color-primary))]" style={{ width: `${p.progress}%` }}></div>
                  </div>

                  {nextStatus && (
                      <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onMove(p.id, nextStatus);
                          }}
                          className="w-6 h-6 flex items-center justify-center rounded-full hover:bg-nexus-primary/10 hover:text-nexus-primary text-gray-500 transition-colors"
                          title={`Mover para ${nextStatus}`}
                      >
                          <ArrowRight size={12} />
                      </button>
                  )}
                </div>
            </div>
        </div>
      ))}
      {projects.length === 0 && (
          <div className="text-center py-8 border-2 border-dashed border-nexus-border rounded opacity-30 hover:opacity-50 transition-opacity">
              <span className="text-xs text-gray-600">Arraste para cá ou crie novo</span>
          </div>
      )}
    </div>
  </div>
);

export const PlannerView: React.FC = () => {
  const { projects, updateProjectStatus, addProject, editProject, deleteProject } = useApp();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | undefined>(undefined);

  const backlog = projects.filter(p => p.status === 'Backlog');
  const todo = projects.filter(p => p.status === 'Em Risco' || p.status === 'Atrasado'); 
  const inProgress = projects.filter(p => p.status === 'Em Andamento');
  const done = projects.filter(p => p.status === 'Concluído');

  const handleCreateNew = () => {
    setEditingProject(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleSave = (projectData: Partial<Project>) => {
    if (editingProject) {
      editProject(editingProject.id, projectData);
    } else {
      addProject(projectData as Omit<Project, 'id'>);
    }
  };

  return (
    <>
      <div className="h-[calc(100vh-140px)] flex flex-col animate-fadeIn">
        <div className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Quadro Tático</h2>
            <p className="text-gray-400 text-sm">Gerencie o fluxo de trabalho estratégico. Clique num card para editar detalhes.</p>
          </div>
          <button 
            onClick={handleCreateNew}
            className="flex items-center gap-2 bg-nexus-primary text-nexus-dark px-4 py-2 rounded font-bold hover:bg-white hover:text-black transition-all shadow-[0_0_15px_rgba(var(--color-primary),0.3)] transform hover:scale-105"
          >
            <Plus size={18} /> Novo Projeto
          </button>
        </div>
        
        <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
          <Column 
              title="Backlog / Ideias" 
              projects={backlog} 
              onMove={updateProjectStatus}
              nextStatus="Em Andamento"
              onCardClick={handleEdit}
              onDelete={deleteProject}
          />
          <Column 
              title="Atenção Necessária" 
              projects={todo} 
              onMove={updateProjectStatus}
              nextStatus="Em Andamento"
              onCardClick={handleEdit}
              onDelete={deleteProject}
          />
          <Column 
              title="Em Execução" 
              projects={inProgress} 
              onMove={updateProjectStatus}
              nextStatus="Concluído"
              onCardClick={handleEdit}
              onDelete={deleteProject}
          />
          <Column 
              title="Concluído" 
              projects={done} 
              onMove={updateProjectStatus}
              onCardClick={handleEdit}
              onDelete={deleteProject}
          />
        </div>
      </div>

      <ProjectModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        onDelete={deleteProject}
        initialData={editingProject}
      />
    </>
  );
};