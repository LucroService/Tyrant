import React from 'react';
import { Card } from './Card';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { useApp } from '../context/AppContext';
import { TrendViewType } from '../types';

interface ChartsSectionProps {
  lineData: any[]; // Data comes from context now mostly
  barData: any[];
  radialData: any[];
}

export const ChartsSection: React.FC<ChartsSectionProps> = () => {
  const { currentTheme, analyticsData, trendView, setTrendView } = useApp();
  const primaryColor = currentTheme.hex;

  // Calculando porcentagem de capacidade baseada em tarefas ativas vs limite teórico (ex: 10 tarefas/dia)
  const activeTasks = analyticsData.weeklyFocus[0] 
      ? (analyticsData.weeklyFocus[0].Alta || 0) + (analyticsData.weeklyFocus[0].Media || 0) + (analyticsData.weeklyFocus[0].Baixa || 0) 
      : 0;
  const capacityPercentage = Math.min(100, Math.round((activeTasks / 15) * 100));
  
  const radialData = [
      { name: 'Ocupado', value: capacityPercentage },
      { name: 'Livre', value: 100 - capacityPercentage }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6 md:mb-8">
      {/* Line Chart - Productivity Trend */}
      <div className="lg:col-span-6">
        <Card 
            title="Tendência de Conclusão de Metas" 
            className="h-[300px] md:h-[350px]"
            action={
                <div className="flex bg-nexus-dark border border-nexus-border rounded p-0.5">
                    {(['Diário', 'Mensal'] as TrendViewType[]).map((view) => (
                        <button
                            key={view}
                            onClick={() => setTrendView(view)}
                            className={`px-3 py-1 text-[10px] font-bold rounded transition-colors uppercase ${
                                trendView === view 
                                ? 'bg-nexus-primary text-nexus-dark' 
                                : 'text-gray-500 hover:text-white'
                            }`}
                        >
                            {view}
                        </button>
                    ))}
                </div>
            }
        >
          {/* 
             FIX RECHARTS ERROR:
             Usamos 'flex-1 relative w-full' para criar um contexto de posicionamento.
             Dentro dele, 'absolute inset-0' garante que o ResponsiveContainer tenha dimensões exatas
             sem depender do fluxo de layout inicial que retorna -1 ou 0.
          */}
          <div className="flex-1 w-full relative min-h-[200px]">
            <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsData.trend}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" stroke="#525252" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip 
                        contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#27272a', color: '#fff' }}
                        itemStyle={{ color: primaryColor }}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke={primaryColor} 
                        strokeWidth={1.5} 
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                    />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Bar Chart - Task Distribution */}
      <div className="lg:col-span-3">
        <Card title="Alocação de Foco (Ativas)" className="h-[300px] md:h-[350px]">
          <div className="flex-1 w-full relative min-h-[200px]">
             <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsData.weeklyFocus} margin={{ top: 20, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                    <XAxis dataKey="name" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#525252" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip 
                        cursor={{fill: '#27272a'}} 
                        contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#27272a', color: '#fff' }} 
                    />
                    <Bar dataKey="Alta" fill={primaryColor} radius={[4, 4, 0, 0]} barSize={30} />
                    <Bar dataKey="Media" fill="#737373" radius={[4, 4, 0, 0]} barSize={30} />
                    <Bar dataKey="Baixa" fill="#404040" radius={[4, 4, 0, 0]} barSize={30} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
          </div>
        </Card>
      </div>

      {/* Circular Chart - Capacity */}
      <div className="lg:col-span-3">
        <Card title="Capacidade Operacional" className="h-[300px] md:h-[350px]">
          <div className="flex-1 w-full relative min-h-[200px]">
             <div className="absolute inset-0">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={radialData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        stroke="none"
                    >
                        {radialData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index === 0 ? primaryColor : '#262626'} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#27272a', color: '#fff' }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <div className="text-3xl font-bold text-white font-mono">{capacityPercentage}%</div>
                <div className="text-xs text-gray-500 uppercase">Carga Atual</div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};