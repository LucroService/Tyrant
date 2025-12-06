import { KPI, ChartDataPoint, Project, ThemeConfig } from './types';

export const THEMES: ThemeConfig[] = [
  { name: 'amarelo', rgb: '255, 195, 0', hex: '#FFC300' },
  { name: 'roxo', rgb: '168, 85, 247', hex: '#A855F7' },
  { name: 'azul', rgb: '59, 130, 246', hex: '#3B82F6' },
  { name: 'vermelho', rgb: '239, 68, 68', hex: '#EF4444' },
  { name: 'verde', rgb: '34, 197, 94', hex: '#22C55E' },
];

export const COMPETENCIES = ['Estratégia', 'Execução', 'Liderança', 'Inovação', 'Bem-estar', 'Networking'];

// KPIs iniciados em Zero
export const MOCK_KPIS: KPI[] = [
  { id: '1', label: 'Progresso Geral', value: '0%', change: 0, icon: 'activity' },
  { id: '2', label: 'Projetos Concluídos', value: 0, change: 0, icon: 'check' },
  { id: '3', label: 'Foco (Prioridade Alta)', value: '0', change: 0, icon: 'target' },
  { id: '4', label: 'Em Risco/Atraso', value: '0', change: 0, icon: 'clock' },
];

// Gráficos vazios ou básicos inicializados
export const LINE_CHART_DATA: ChartDataPoint[] = [
  { name: 'Sem 1', value: 0 },
  { name: 'Sem 2', value: 0 },
  { name: 'Sem 3', value: 0 },
  { name: 'Sem 4', value: 0 },
];

export const BAR_CHART_DATA: ChartDataPoint[] = [];

export const RADIAL_DATA: ChartDataPoint[] = [];

// Lista de projetos vazia
export const MOCK_PROJECTS: Project[] = [];