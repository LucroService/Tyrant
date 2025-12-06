

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ViewType, ThemeConfig, Project, KPI, AnalyticsData, Difficulty, Notification, TrendViewType, FlowNode, FlowEdge } from '../types';
import { THEMES, MOCK_PROJECTS, MOCK_KPIS, COMPETENCIES as INITIAL_COMPETENCIES } from '../constants';

interface AppContextType {
  currentView: ViewType;
  setCurrentView: (view: ViewType) => void;
  currentTheme: ThemeConfig;
  setTheme: (themeName: string) => void;
  projects: Project[];
  updateProjectStatus: (id: string, status: Project['status']) => void;
  addProject: (project: Omit<Project, 'id'>) => void;
  editProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  kpis: KPI[];
  startDate: Date;
  analyticsData: AnalyticsData;
  competencies: string[];
  addCompetency: (name: string) => void;
  notifications: Notification[];
  clearNotifications: () => void;
  userProfileImage: string | null;
  updateUserProfileImage: (img: string) => void;
  trendView: TrendViewType;
  setTrendView: (view: TrendViewType) => void;
  operatorName: string;
  setOperatorName: (name: string) => void;
  settings: {
      alerts: boolean;
      aiSummary: boolean;
  };
  toggleSetting: (key: 'alerts' | 'aiSummary') => void;
  logout: () => void;
  // Flowchart
  flowNodes: FlowNode[];
  flowEdges: FlowEdge[];
  addFlowNode: (node: Omit<FlowNode, 'id'>) => void;
  updateFlowNodePosition: (id: string, x: number, y: number) => void;
  addFlowEdge: (source: string, target: string) => void;
  deleteFlowNode: (id: string) => void;
  deleteFlowEdge: (id: string) => void;
  updateFlowNodeLabel: (id: string, label: string) => void;
  linkNodeToProject: (nodeId: string, projectId: string) => void;
  toggleNodeStatus: (nodeId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Configuração de XP por dificuldade
const XP_TABLE: Record<Difficulty, number> = {
    'Fácil': 10,
    'Média': 30,
    'Difícil': 60,
    'Extrema': 120
};

// Configuração de Níveis
const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 2000];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(THEMES[0]);
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS);
  const [kpis, setKpis] = useState<KPI[]>(MOCK_KPIS);
  const [startDate] = useState<Date>(new Date());
  const [competencies, setCompetencies] = useState<string[]>(INITIAL_COMPETENCIES);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userProfileImage, setUserProfileImage] = useState<string | null>(null);
  const [trendView, setTrendView] = useState<TrendViewType>('Diário');
  const [operatorName, setOperatorName] = useState('Comandante');
  
  // Flowchart State
  const [flowNodes, setFlowNodes] = useState<FlowNode[]>([]);
  const [flowEdges, setFlowEdges] = useState<FlowEdge[]>([]);
  
  const [settings, setSettings] = useState({
      alerts: true,
      aiSummary: true
  });
  
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    radar: [],
    weeklyFocus: [],
    trend: []
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', currentTheme.rgb);
  }, [currentTheme]);

  useEffect(() => {
    calculateRealtimeKPIs();
    calculateAnalytics();
    checkDueDates();
  }, [projects, competencies, trendView]); // Recalcula quando trendView muda

  const addCompetency = (name: string) => {
      if (!competencies.includes(name)) {
          setCompetencies(prev => [...prev, name]);
      }
  };

  const updateUserProfileImage = (img: string) => {
      setUserProfileImage(img);
  };

  const checkDueDates = () => {
      const today = new Date().toISOString().split('T')[0];
      const newNotifications: Notification[] = [];

      projects.forEach(p => {
          if (p.dueDate === today && p.status !== 'Concluído') {
              newNotifications.push({
                  id: `due-${p.id}`,
                  message: `Atenção: O protocolo "${p.name}" tem entrega prevista para HOJE.`,
                  type: 'alert',
                  date: today
              });
          }
      });

      setNotifications(newNotifications);
  };

  const clearNotifications = () => {
      setNotifications([]);
  };

  const toggleSetting = (key: 'alerts' | 'aiSummary') => {
      setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const logout = () => {
      // Simulação de logout - na prática recarrega a página ou limpa estado
      window.location.reload();
  };

  const calculateRealtimeKPIs = () => {
    const totalProjects = projects.length;
    
    if (totalProjects === 0) {
        setKpis(prev => prev.map(k => ({ ...k, value: 0, change: 0 })));
        return;
    }

    const totalProgress = projects.reduce((acc, curr) => acc + curr.progress, 0);
    const avgProgress = Math.round(totalProgress / totalProjects);
    const completedCount = projects.filter(p => p.status === 'Concluído').length;
    const highPriorityActive = projects.filter(p => p.priority === 'Alta' && p.status !== 'Concluído' && p.status !== 'Backlog').length;
    const problematicCount = projects.filter(p => p.status === 'Em Risco' || p.status === 'Atrasado').length;

    setKpis(prev => [
      { ...prev[0], value: `${avgProgress}%`, change: avgProgress > 0 ? 5 : 0 }, 
      { ...prev[1], value: completedCount, change: completedCount > 0 ? 10 : 0 },
      { ...prev[2], value: highPriorityActive, change: 0 },
      { ...prev[3], value: problematicCount, change: problematicCount > 0 ? -5 : 0, icon: 'clock' }
    ]);
  };

  const calculateLevel = (xp: number) => {
      let level = 1;
      for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
          if (xp >= LEVEL_THRESHOLDS[i]) {
              level = i + 1;
          } else {
              break;
          }
      }
      return level > 5 ? 5 : level;
  };

  const calculateAnalytics = () => {
    // 1. Radar Calculation
    const radar = competencies.map(comp => {
        const completedProjects = projects.filter(p => p.competency === comp && p.status === 'Concluído');
        const totalXP = completedProjects.reduce((acc, p) => acc + (XP_TABLE[p.difficulty] || 0), 0);
        const currentLevel = calculateLevel(totalXP);
        const nextLevelXP = LEVEL_THRESHOLDS[currentLevel] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
        const radarValue = (currentLevel / 5) * 100;

        return {
            subject: comp,
            A: radarValue,
            fullMark: 100,
            level: currentLevel,
            xp: totalXP,
            nextLevelXp: nextLevelXP
        };
    });

    // 2. Weekly Focus (Alocação Real) - FIX
    const activeProjects = projects.filter(p => p.status !== 'Concluído' && p.status !== 'Backlog');
    const focusData = [
        {
            name: 'Ativas',
            Alta: activeProjects.filter(p => p.priority === 'Alta').length,
            Media: activeProjects.filter(p => p.priority === 'Média').length,
            Baixa: activeProjects.filter(p => p.priority === 'Baixa').length,
        }
    ];

    // 3. Trend Calculation (Real-time based on completedAt)
    let trendData = [];
    const completedProjects = projects.filter(p => p.status === 'Concluído' && p.completedAt);
    const today = new Date();

    if (trendView === 'Diário') {
        // Últimos 7 dias
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(today.getDate() - i);
            const dateStr = d.toISOString().split('T')[0]; // YYYY-MM-DD
            
            // Conta quantos projetos foram concluídos NESTE dia ou ANTES (Acumulativo)
            // Para ser acumulativo de "Conclusão de Metas", somamos o total até aquele dia
            const count = completedProjects.filter(p => p.completedAt && p.completedAt <= dateStr).length;
            
            const dayName = d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
            trendData.push({ name: dayName, value: count, day: dateStr });
        }
    } else {
        // Mensal (Últimos 6 meses)
        for (let i = 5; i >= 0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const monthStr = d.toISOString().slice(0, 7); // YYYY-MM
            
            // Filtra projetos concluídos até o final deste mês
            const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().split('T')[0];
            const count = completedProjects.filter(p => p.completedAt && p.completedAt <= endOfMonth).length;

            const monthName = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
            trendData.push({ name: monthName, value: count });
        }
    }

    setAnalyticsData({
        radar,
        weeklyFocus: focusData,
        trend: trendData
    });
  };

  const setTheme = (themeName: string) => {
    const theme = THEMES.find(t => t.name === themeName);
    if (theme) {
      setCurrentTheme(theme);
    }
  };

  const updateProjectStatus = (id: string, status: Project['status']) => {
    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        let updates: Partial<Project> = { status };
        
        // Lógica de Conclusão: Define Data e Progresso 100%
        if (status === 'Concluído') {
            updates.progress = 100;
            if (!p.completedAt) {
                updates.completedAt = new Date().toISOString().split('T')[0];
            }
        } else if (p.status === 'Concluído') {
            // Se reabrir a tarefa, remove a data de conclusão
            updates.completedAt = undefined;
            if (updates.progress === 100) updates.progress = 90; // Volta um pouco pra indicar atividade
        }

        if (status === 'Backlog') updates.progress = 0;
        if (status === 'Em Andamento' && p.progress === 0) updates.progress = 10;
        
        return { ...p, ...updates };
      }
      return p;
    }));
  };

  const addProject = (projectData: Omit<Project, 'id'>) => {
    const newProject: Project = {
      ...projectData,
      id: Math.random().toString(36).substr(2, 9),
    };
    // Se criar já concluído
    if (newProject.status === 'Concluído') {
        newProject.completedAt = new Date().toISOString().split('T')[0];
        newProject.progress = 100;
    }
    setProjects(prev => [...prev, newProject]);
  };

  const editProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => {
        if (p.id === id) {
             const updated = { ...p, ...updates };
             // Se marcou concluído na edição e não tinha data
             if (updated.status === 'Concluído' && !p.completedAt) {
                 updated.completedAt = new Date().toISOString().split('T')[0];
                 updated.progress = 100;
             }
             // Se reabriu
             if (p.status === 'Concluído' && updated.status !== 'Concluído') {
                 updated.completedAt = undefined;
             }
             return updated;
        }
        return p;
    }));
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    // Se deletar projeto, remover o vinculo do fluxograma
    setFlowNodes(prev => prev.map(n => n.projectId === id ? { ...n, projectId: undefined, label: 'Meta Removida' } : n));
  };

  // --- Flowchart Functions ---

  const addFlowNode = (node: Omit<FlowNode, 'id'>) => {
      const newNode: FlowNode = {
          ...node,
          id: `node-${Date.now()}`
      };
      setFlowNodes(prev => [...prev, newNode]);
  };

  const updateFlowNodePosition = (id: string, x: number, y: number) => {
      setFlowNodes(prev => prev.map(n => n.id === id ? { ...n, x, y } : n));
  };

  const addFlowEdge = (source: string, target: string) => {
      // Evita duplicatas e auto-loops
      if (source === target) return;
      if (flowEdges.some(e => e.source === source && e.target === target)) return;

      const newEdge: FlowEdge = {
          id: `edge-${Date.now()}`,
          source,
          target
      };
      setFlowEdges(prev => [...prev, newEdge]);
  };

  const deleteFlowNode = (id: string) => {
      setFlowNodes(prev => prev.filter(n => n.id !== id));
      setFlowEdges(prev => prev.filter(e => e.source !== id && e.target !== id));
  };

  const deleteFlowEdge = (id: string) => {
      setFlowEdges(prev => prev.filter(e => e.id !== id));
  };

  const updateFlowNodeLabel = (id: string, label: string) => {
      setFlowNodes(prev => prev.map(n => n.id === id ? { ...n, label } : n));
  };

  const linkNodeToProject = (nodeId: string, projectId: string) => {
      const project = projects.find(p => p.id === projectId);
      setFlowNodes(prev => prev.map(n => {
          if (n.id === nodeId) {
              return { 
                  ...n, 
                  projectId, 
                  label: project ? project.name : n.label,
                  // Sincroniza status inicial
                  status: project?.status === 'Concluído' ? 'done' : 'active'
              };
          }
          return n;
      }));
  };

  const toggleNodeStatus = (nodeId: string) => {
      setFlowNodes(prev => prev.map(n => {
          if (n.id === nodeId) {
              const newStatus = n.status === 'done' ? 'active' : 'done';
              
              // Se tiver projeto vinculado, atualiza o projeto também
              if (n.projectId) {
                  updateProjectStatus(n.projectId, newStatus === 'done' ? 'Concluído' : 'Em Andamento');
              }

              return { ...n, status: newStatus };
          }
          return n;
      }));
  };

  return (
    <AppContext.Provider value={{ 
      currentView, 
      setCurrentView, 
      currentTheme, 
      setTheme, 
      projects, 
      updateProjectStatus,
      addProject,
      editProject,
      deleteProject,
      kpis,
      startDate,
      analyticsData,
      competencies,
      addCompetency,
      notifications,
      clearNotifications,
      userProfileImage,
      updateUserProfileImage,
      trendView,
      setTrendView,
      operatorName,
      setOperatorName,
      settings,
      toggleSetting,
      logout,
      // Flowchart
      flowNodes,
      flowEdges,
      addFlowNode,
      updateFlowNodePosition,
      addFlowEdge,
      deleteFlowNode,
      deleteFlowEdge,
      updateFlowNodeLabel,
      linkNodeToProject,
      toggleNodeStatus
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp deve ser usado dentro de um AppProvider');
  return context;
};