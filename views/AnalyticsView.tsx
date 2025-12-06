import React from 'react';
import { Card } from '../components/Card';
import { useApp } from '../context/AppContext';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

// Custom Tooltip for Radar to show Levels
const CustomRadarTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0f0f0f] border border-[#333] p-3 rounded shadow-xl z-50">
          <p className="font-bold text-white mb-1">{data.subject}</p>
          <div className="text-xs text-gray-400">
             <p>Nível Atual: <span className="text-nexus-primary font-bold">LVL {data.level}</span></p>
             <p>XP Total: {data.xp}</p>
             <p>Próx. Nível: {data.nextLevelXp} XP</p>
          </div>
        </div>
      );
    }
    return null;
  };

export const AnalyticsView: React.FC = () => {
  const { currentTheme, analyticsData } = useApp();
  const primaryColor = currentTheme.hex;

  return (
    <div className="space-y-6 animate-fadeIn">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Radar Chart - Gamified */}
            <Card title="Radar de Competências (Níveis 1-5)" className="h-[400px]">
                <div className="absolute top-4 right-6 text-[10px] text-gray-500 max-w-[200px] text-right z-10">
                    Conclua tarefas para ganhar XP e subir de nível em cada competência.
                </div>
                {/* FIX: Wrapper absoluto para evitar collapse do Recharts */}
                <div className="flex-1 w-full relative min-h-[300px]">
                    <div className="absolute inset-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={analyticsData.radar}>
                                <PolarGrid stroke="#333" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar
                                    name="Nível"
                                    dataKey="A"
                                    stroke={primaryColor}
                                    strokeWidth={2}
                                    fill={primaryColor}
                                    fillOpacity={0.2}
                                />
                                <Tooltip content={<CustomRadarTooltip />} cursor={false} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                {/* Visual Level Indicators */}
                <div className="absolute bottom-4 left-0 w-full flex justify-center gap-4 text-[10px] text-gray-600 font-mono pointer-events-none">
                    <span>LVL 1 (0 XP)</span>
                    <span>LVL 3 (300 XP)</span>
                    <span>LVL 5 (1000+ XP)</span>
                </div>
            </Card>

            {/* Bar Chart - Allocation Corrected */}
            <Card title="Alocação de Foco (Tarefas Ativas)" className="h-[400px]">
                <div className="flex-1 w-full relative min-h-[300px]">
                    <div className="absolute inset-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analyticsData.weeklyFocus} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis dataKey="name" stroke="#525252" tickLine={false} fontSize={12} />
                                <YAxis stroke="#525252" tickLine={false} allowDecimals={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f0f0f', borderColor: '#333', color: '#fff' }} 
                                    cursor={{fill: '#27272a'}} 
                                />
                                <Bar dataKey="Alta" stackId="a" fill={primaryColor} name="Alta Prioridade" radius={[0, 0, 4, 4]} />
                                <Bar dataKey="Media" stackId="a" fill="#525252" name="Média Prioridade" />
                                <Bar dataKey="Baixa" stackId="a" fill="#262626" name="Baixa Prioridade" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </Card>
        </div>

        {/* Line/Area Chart - Tech LED Look (Toned Down) */}
        <Card title="Tendência de Conclusão de Metas (Mensal)" className="h-[350px]">
             <div className="flex-1 w-full relative min-h-[250px]">
                <div className="absolute inset-0">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={analyticsData.trend}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="colorValueTech" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={primaryColor} stopOpacity={0.3}/> {/* Opacidade reduzida */}
                                    <stop offset="95%" stopColor={primaryColor} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
                            <XAxis dataKey="name" stroke="#525252" tickLine={false} axisLine={false} />
                            <YAxis stroke="#525252" tickLine={false} axisLine={false} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f0f0f', borderColor: primaryColor, color: '#fff' }} 
                            />
                            <Area 
                                type="monotone" 
                                dataKey="value" 
                                stroke={primaryColor} 
                                strokeWidth={2}
                                fillOpacity={1} 
                                fill="url(#colorValueTech)" 
                                style={{ filter: `drop-shadow(0px 0px 2px ${primaryColor})` }} 
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                {/* Fake LED Bar at bottom - Reduced opacity */}
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-nexus-primary to-transparent opacity-30 z-10 pointer-events-none"></div>
            </div>
        </Card>
    </div>
  );
};