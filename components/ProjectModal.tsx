import React, { useState, useEffect } from 'react';
import { Project, Competency, Difficulty } from '../types';
import { X, Save, Trash2, Layout, Calendar as CalendarIcon, User, Flag, Activity, BrainCircuit, BarChart2, Plus, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (project: Partial<Project>) => void;
  onDelete?: (id: string) => void;
  initialData?: Project;
}

const priorities: Project['priority'][] = ['Baixa', 'Média', 'Alta'];
const difficulties: Difficulty[] = ['Fácil', 'Média', 'Difícil', 'Extrema'];

// Mapping structure to group statuses by the Planner Column names
const statusMapping = [
  { 
    group: "Backlog / Ideias", 
    options: ['Backlog'] as Project['status'][] 
  },
  { 
    group: "Atenção Necessária", 
    options: ['Em Risco', 'Atrasado'] as Project['status'][] 
  },
  { 
    group: "Em Execução", 
    options: ['Em Andamento'] as Project['status'][] 
  },
  { 
    group: "Concluído", 
    options: ['Concluído'] as Project['status'][] 
  }
];

// --- Subcomponente: Custom Calendar Picker ---
const CalendarPicker: React.FC<{ value: string, onChange: (date: string) => void }> = ({ value, onChange }) => {
    const [currentDate, setCurrentDate] = useState(new Date(value || new Date()));
    const [showCalendar, setShowCalendar] = useState(false);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    const handleDateClick = (day: number) => {
        // Formatar para YYYY-MM-DD para compatibilidade com input date
        const selectedDate = new Date(year, month, day);
        // Ajuste de timezone offset para evitar o dia anterior
        const offset = selectedDate.getTimezoneOffset();
        const adjustedDate = new Date(selectedDate.getTime() - (offset*60*1000));
        
        onChange(adjustedDate.toISOString().split('T')[0]);
        setShowCalendar(false);
    };

    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));

    const renderCalendarGrid = () => {
        const totalDays = daysInMonth(year, month);
        const startDay = firstDayOfMonth(year, month);
        const days = [];

        // Empty slots for days before the 1st
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-8 w-8"></div>);
        }

        // Days
        for (let i = 1; i <= totalDays; i++) {
            const dateStr = new Date(year, month, i).toISOString().split('T')[0];
            // Comparação mais robusta
            const valueDate = new Date(value);
            const isMatch = valueDate.getDate() === i && valueDate.getMonth() === month && valueDate.getFullYear() === year;

            days.push(
                <button
                    key={i}
                    type="button"
                    onClick={() => handleDateClick(i)}
                    className={`h-8 w-8 text-xs rounded-full flex items-center justify-center transition-all ${
                        isMatch
                            ? 'bg-nexus-primary text-nexus-dark font-bold shadow-[0_0_10px_rgb(var(--color-primary))] scale-110'
                            : 'text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                >
                    {i}
                </button>
            );
        }
        return days;
    };

    return (
        <div className="relative w-full">
            <div 
                className="bg-nexus-dark/50 p-3 rounded-lg border border-nexus-border hover:bg-white/5 transition-colors cursor-pointer flex items-center justify-between group"
                onClick={() => setShowCalendar(!showCalendar)}
            >
                 <div className="flex items-center gap-2 text-sm text-gray-200">
                    <CalendarIcon size={14} className="text-nexus-primary opacity-70 group-hover:opacity-100" />
                    {value ? new Date(value).toLocaleDateString('pt-BR', {day: '2-digit', month: 'long', year: 'numeric'}) : 'Selecionar Data'}
                 </div>
            </div>

            {showCalendar && (
                <div className="absolute top-full left-0 mt-2 bg-[#050505] border border-nexus-border rounded-xl shadow-2xl z-50 p-4 w-64 animate-fadeIn">
                    <div className="flex justify-between items-center mb-4">
                        <button type="button" onClick={prevMonth} className="p-1 hover:text-white text-gray-500"><ChevronLeft size={16} /></button>
                        <span className="text-sm font-bold text-white">{monthNames[month]} {year}</span>
                        <button type="button" onClick={nextMonth} className="p-1 hover:text-white text-gray-500"><ChevronRight size={16} /></button>
                    </div>
                    <div className="grid grid-cols-7 gap-1 mb-2">
                        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(d => (
                            <span key={d} className="text-[10px] text-gray-600 text-center font-bold">{d}</span>
                        ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1">
                        {renderCalendarGrid()}
                    </div>
                </div>
            )}
            
            {/* Backdrop invisible para fechar */}
            {showCalendar && (
                <div className="fixed inset-0 z-40" onClick={() => setShowCalendar(false)}></div>
            )}
        </div>
    );
};


export const ProjectModal: React.FC<ProjectModalProps> = ({ isOpen, onClose, onSave, onDelete, initialData }) => {
  const { competencies, addCompetency } = useApp();
  const [formData, setFormData] = useState<Partial<Project>>({
    name: '',
    status: 'Backlog',
    priority: 'Média',
    owner: 'Eu',
    dueDate: new Date().toISOString().split('T')[0],
    progress: 0,
    competency: 'Execução',
    difficulty: 'Média'
  });

  const [isAddingCompetency, setIsAddingCompetency] = useState(false);
  const [newCompetencyName, setNewCompetencyName] = useState('');
  
  // Estado para controle de exclusão segura
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useEffect(() => {
    // Resetar estado de deleção quando modal abre ou projeto muda
    setIsConfirmingDelete(false);

    if (initialData) {
      setFormData(initialData);
    } else {
      setFormData({
        name: '',
        status: 'Backlog',
        priority: 'Média',
        owner: 'Eu',
        dueDate: new Date().toISOString().split('T')[0],
        progress: 0,
        competency: 'Execução',
        difficulty: 'Média'
      });
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleAddCompetency = () => {
      if (newCompetencyName.trim()) {
          addCompetency(newCompetencyName.trim());
          setFormData({ ...formData, competency: newCompetencyName.trim() });
          setNewCompetencyName('');
          setIsAddingCompetency(false);
      }
  };

  const handleDeleteClick = () => {
    if (initialData && onDelete) {
        if (isConfirmingDelete) {
            // Se já está confirmando, executa a exclusão real
            onDelete(initialData.id);
            onClose();
        } else {
            // Entra no estado de confirmação
            setIsConfirmingDelete(true);
            // Reseta automaticamente após 3 segundos
            setTimeout(() => setIsConfirmingDelete(false), 3000);
        }
    }
  };

  const handleComplete = () => {
      onSave({...formData, status: 'Concluído', progress: 100});
      onClose();
  }

  const getPriorityColor = (p: string) => {
      if (p === 'Alta') return 'border-red-500/50 text-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)] bg-red-500/10';
      if (p === 'Média') return 'border-yellow-500/50 text-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.2)] bg-yellow-500/10';
      return 'border-blue-500/50 text-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.2)] bg-blue-500/10';
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn p-2 md:p-4 overflow-hidden">
      <div 
        className="bg-[#0a0a0a] border border-nexus-border w-full max-w-5xl rounded-xl shadow-2xl relative flex flex-col max-h-[95vh] lg:max-h-[90vh]"
      >
        
        {/* Header Tech */}
        <div className="flex justify-between items-center p-4 md:p-6 border-b border-nexus-border bg-nexus-card/30 shrink-0">
          <div className="flex items-center gap-3">
             <div className="w-1 h-6 bg-nexus-primary rounded-full shadow-[0_0_8px_rgb(var(--color-primary))]"></div>
             <div>
                <h2 className="text-lg md:text-xl font-bold text-white tracking-wider uppercase font-mono">
                    {initialData ? 'Editar Protocolo' : 'Novo Protocolo'}
                </h2>
                <p className="text-[10px] text-nexus-primary font-mono opacity-70">SISTEMA TIRANO v2.0</p>
             </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors bg-nexus-dark p-2 rounded-full border border-nexus-border hover:bg-white/5 hover:border-gray-500">
            <X size={18} />
          </button>
        </div>

        {/* 
            GRID LAYOUT - ESPAÇADO E INTUITIVO 
        */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-4 md:p-8 overscroll-contain bg-[#050505]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
                
                {/* COLUNA ESQUERDA: IDENTIDADE & PROGRESSO */}
                <div className="lg:col-span-7 space-y-6 md:space-y-8">
                    
                    {/* Bloco 1: Identidade */}
                    <div className="bg-nexus-card/20 p-4 md:p-6 rounded-xl border border-nexus-border/50">
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                            <Layout size={14} className="text-nexus-primary" /> Identificação da Missão
                        </label>
                        
                        <div className="space-y-5">
                            <input 
                                type="text" 
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                className="w-full bg-nexus-dark border border-nexus-border rounded-lg p-3 md:p-4 text-white text-lg md:text-xl focus:border-nexus-primary focus:outline-none transition-all placeholder-gray-700 font-medium hover:border-nexus-border/80"
                                placeholder="Nome do protocolo..."
                            />
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-gray-500 uppercase mb-2 block">Responsável</label>
                                    <div className="bg-nexus-dark/50 p-3 rounded-lg border border-nexus-border focus-within:border-nexus-primary/50 flex items-center gap-2">
                                        <User size={14} className="text-gray-500" />
                                        <input 
                                            type="text" 
                                            value={formData.owner}
                                            onChange={(e) => setFormData({...formData, owner: e.target.value})}
                                            className="w-full bg-transparent border-none outline-none text-gray-200 text-sm"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-gray-500 uppercase mb-2 block">Prazo de Execução</label>
                                    <CalendarPicker 
                                        value={formData.dueDate || ''} 
                                        onChange={(date) => setFormData({...formData, dueDate: date})}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                     {/* Bloco 4: Status */}
                     <div className="bg-nexus-card/20 p-4 md:p-6 rounded-xl border border-nexus-border/50">
                        <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
                            <Activity size={14} className="text-nexus-primary" /> Status Operacional
                        </label>
                        <div className="space-y-4">
                            {statusMapping.map((group, idx) => (
                                <div key={idx} className="flex flex-col sm:flex-row gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0">
                                    <span className="text-[10px] uppercase text-gray-500 w-28 font-mono shrink-0 pt-1.5">{group.group}</span>
                                    <div className="flex flex-wrap gap-2 flex-1">
                                        {group.options.map(s => (
                                            <button
                                                key={s}
                                                type="button"
                                                onClick={() => setFormData({...formData, status: s})}
                                                className={`px-3 py-1.5 rounded border text-xs transition-all ${
                                                    formData.status === s
                                                    ? 'bg-nexus-primary text-nexus-dark border-nexus-primary font-bold shadow-[0_0_5px_rgb(var(--color-primary))] scale-105'
                                                    : 'bg-nexus-dark border-nexus-border text-gray-400 hover:text-white hover:border-gray-500 hover:bg-white/5'
                                                }`}
                                            >
                                                {s}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Bloco 5: Progresso */}
                    <div className="bg-nexus-dark/30 p-4 md:p-6 rounded-xl border border-nexus-border">
                        <div className="flex justify-between items-end mb-4">
                            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Barra de Progresso</label>
                            <span className="text-2xl font-mono text-nexus-primary font-bold">{formData.progress}%</span>
                        </div>
                        <div className="relative h-6 w-full">
                            <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                step="5"
                                value={formData.progress}
                                onChange={(e) => setFormData({...formData, progress: parseInt(e.target.value)})}
                                className="w-full h-full bg-gray-800/50 rounded-lg appearance-none cursor-pointer accent-nexus-primary absolute top-0 z-20 opacity-0"
                            />
                            <div className="absolute top-1 left-0 w-full h-4 bg-gray-800 rounded-full overflow-hidden z-10">
                                <div 
                                    className="h-full bg-nexus-primary transition-all duration-300 shadow-[0_0_10px_rgb(var(--color-primary))]" 
                                    style={{ width: `${formData.progress}%` }}
                                ></div>
                            </div>
                            <div 
                                className="absolute top-0 w-6 h-6 bg-white border-2 border-nexus-primary rounded-full shadow-lg z-10 pointer-events-none transition-all duration-300 flex items-center justify-center"
                                style={{ left: `calc(${formData.progress}% - 12px)` }}
                            >
                                <div className="w-1.5 h-1.5 bg-nexus-dark rounded-full"></div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* COLUNA DIREITA: PARÂMETROS TÁTICOS */}
                <div className="lg:col-span-5 space-y-6 md:space-y-8">
                    
                     <div className="bg-nexus-card/20 p-4 md:p-6 rounded-xl border border-nexus-border/50 h-full flex flex-col">
                        <div className="mb-6 pb-4 border-b border-white/5">
                            <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                                <BrainCircuit size={16} className="text-nexus-primary" /> Parâmetros Táticos
                            </h3>
                            <p className="text-[10px] text-gray-500 mt-1">Defina as métricas para o Radar de Competências e cálculo de XP.</p>
                        </div>

                        {/* Competência */}
                        <div className="space-y-4 mb-8">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-bold text-gray-400 uppercase">Área de Competência</label>
                                {!isAddingCompetency && (
                                    <button 
                                        type="button"
                                        onClick={() => setIsAddingCompetency(true)}
                                        className="text-[10px] flex items-center gap-1 text-nexus-primary hover:text-white transition-colors bg-nexus-primary/10 px-2 py-0.5 rounded border border-nexus-primary/20"
                                    >
                                        <Plus size={10} /> NOVA
                                    </button>
                                )}
                            </div>
                            
                            {isAddingCompetency ? (
                                <div className="flex items-center gap-2 animate-fadeIn bg-nexus-dark p-2 rounded border border-nexus-border">
                                    <input 
                                        type="text"
                                        autoFocus
                                        value={newCompetencyName}
                                        onChange={(e) => setNewCompetencyName(e.target.value)}
                                        placeholder="Ex: Marketing"
                                        className="flex-1 bg-transparent border-none text-xs text-white focus:outline-none"
                                        onKeyDown={(e) => e.key === 'Enter' && handleAddCompetency()}
                                    />
                                    <button onClick={handleAddCompetency} className="p-1 bg-nexus-primary text-nexus-dark rounded hover:bg-white"><Check size={12}/></button>
                                    <button onClick={() => setIsAddingCompetency(false)} className="p-1 bg-gray-700 text-white rounded hover:bg-gray-600"><X size={12}/></button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-2">
                                    {competencies.map(comp => (
                                        <button
                                            key={comp}
                                            type="button"
                                            onClick={() => setFormData({...formData, competency: comp})}
                                            className={`py-2 px-2 rounded border text-[10px] transition-all truncate text-center ${
                                                formData.competency === comp
                                                ? 'bg-nexus-primaryDim border-nexus-primary text-nexus-primary font-bold'
                                                : 'bg-nexus-dark border-nexus-border text-gray-500 hover:border-gray-500 hover:bg-white/5'
                                            }`}
                                            title={comp}
                                        >
                                            {comp}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Dificuldade */}
                        <div className="space-y-4 mb-8">
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase">
                                <BarChart2 size={12} /> Nível de Dificuldade (XP)
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                {difficulties.map(diff => (
                                    <button
                                        key={diff}
                                        type="button"
                                        onClick={() => setFormData({...formData, difficulty: diff})}
                                        className={`py-3 px-2 rounded-lg border text-[11px] transition-all ${
                                            formData.difficulty === diff
                                            ? 'bg-nexus-card border-white text-white font-bold shadow-lg'
                                            : 'bg-nexus-dark border-nexus-border text-gray-600 hover:border-gray-500'
                                        }`}
                                    >
                                        {diff}
                                    </button>
                                ))}
                            </div>
                        </div>

                         {/* Prioridade */}
                         <div className="space-y-4">
                            <label className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase">
                                <Flag size={12} /> Prioridade
                            </label>
                            <div className="grid grid-cols-1 gap-3">
                                {priorities.map(p => (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setFormData({...formData, priority: p})}
                                        className={`py-2 px-4 rounded border text-sm font-semibold transition-all relative overflow-hidden flex items-center justify-between ${
                                            formData.priority === p 
                                            ? getPriorityColor(p)
                                            : 'bg-nexus-dark border-nexus-border text-gray-500 hover:border-gray-600 hover:bg-white/5'
                                        }`}
                                    >
                                        {p}
                                        {formData.priority === p && <Check size={14} />}
                                    </button>
                                ))}
                            </div>
                        </div>

                     </div>
                </div>
            </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 md:p-6 border-t border-nexus-border bg-nexus-card/80 backdrop-blur flex flex-col md:flex-row gap-3 md:gap-0 justify-between items-center shrink-0">
             <div className="flex items-center gap-3 w-full md:w-auto order-2 md:order-1">
                {initialData && onDelete && (
                <button 
                    type="button"
                    onClick={handleDeleteClick}
                    className={`flex-1 md:flex-none group relative flex items-center justify-center gap-2 px-4 py-2 rounded transition-all duration-300 ${
                        isConfirmingDelete 
                        ? 'bg-red-600 text-white border border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.5)]' 
                        : 'border border-red-500/30 text-red-500 hover:bg-red-500/5 hover:border-red-500/50'
                    }`}
                >
                    <Trash2 size={16} className={isConfirmingDelete ? "animate-pulse" : "group-hover:scale-110 transition-transform"} /> 
                    <span className="font-semibold text-xs tracking-wider">
                        {isConfirmingDelete ? 'CONFIRMAR?' : 'ELIMINAR'}
                    </span>
                </button>
                )}
                
                {/* Botão Concluir */}
                <button
                    type="button"
                    onClick={handleComplete}
                    className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded border border-green-500/30 text-green-500 hover:bg-green-500/5 hover:border-green-500/50 transition-all duration-300"
                >
                    <Check size={16} />
                    <span className="font-semibold text-xs tracking-wider">CONCLUIR</span>
                </button>
             </div>
            
            <button 
              onClick={handleSubmit}
              className="w-full md:w-auto bg-nexus-primary text-nexus-dark font-bold px-8 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-white hover:text-black transition-all shadow-[0_0_20px_rgba(var(--color-primary),0.2)] transform hover:scale-[1.02] order-1 md:order-2"
            >
              <Save size={18} />
              {initialData ? 'SALVAR DADOS' : 'INICIAR PROTOCOLO'}
            </button>
        </div>

      </div>
    </div>
  );
};