

export interface KPI {
  id: string;
  label: string;
  value: string | number;
  change: number; // Porcentagem
  icon: 'target' | 'activity' | 'check' | 'clock';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  secondary?: number;
  subject?: string; // Para o Radar
  A?: number;       // Para o Radar (Valor atual 0-100 para o gráfico)
  fullMark?: number;// Para o Radar
  level?: number;   // Nível atual (1-5)
  xp?: number;      // XP atual
  nextLevelXp?: number; // XP para o próximo nível
  // Para Bar Chart Stacked
  Alta?: number;
  Media?: number;
  Baixa?: number;
  day?: string;
}

export type Competency = string; // Alterado para string para permitir adição dinâmica

export type Difficulty = 'Fácil' | 'Média' | 'Difícil' | 'Extrema';

export interface Project {
  id: string;
  name: string;
  status: 'Em Andamento' | 'Em Risco' | 'Concluído' | 'Atrasado' | 'Backlog';
  progress: number;
  dueDate: string;
  completedAt?: string; // Timestamp ISO da conclusão
  owner: string;
  priority: 'Alta' | 'Média' | 'Baixa';
  competency: Competency;
  difficulty: Difficulty;
}

export interface Insight {
  title: string;
  description: string;
  type: 'strategic' | 'operational' | 'warning';
}

export enum TimeRange {
  Day = 'Dia',
  Week = 'Semana',
  Month = 'Mês'
}

export type ViewType = 'dashboard' | 'planner' | 'analytics' | 'settings' | 'flowchart';

export type ThemeColor = 'amarelo' | 'roxo' | 'azul' | 'vermelho' | 'verde';

export type TrendViewType = 'Diário' | 'Mensal';

export interface ThemeConfig {
  name: ThemeColor;
  rgb: string;
  hex: string;
}

export interface AnalyticsData {
    radar: ChartDataPoint[];
    weeklyFocus: ChartDataPoint[];
    trend: ChartDataPoint[];
}

export interface Notification {
    id: string;
    message: string;
    type: 'alert' | 'info';
    date: string;
}

// Flowchart Types
export interface FlowNode {
    id: string;
    type: 'goal' | 'milestone' | 'task';
    label: string;
    x: number;
    y: number;
    status: 'pending' | 'active' | 'done';
    projectId?: string; // Link opcional para um projeto real
}

export interface FlowEdge {
    id: string;
    source: string;
    target: string;
}