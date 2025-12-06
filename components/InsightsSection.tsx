import React, { useState } from 'react';
import { Card } from './Card';
import { Insight, KPI, Project } from '../types';
import { generateStrategicInsights } from '../services/geminiService';
import { Sparkles, RefreshCw, Zap, AlertTriangle, Lightbulb, MessageSquare } from 'lucide-react';

interface InsightsSectionProps {
  kpis: KPI[];
  projects: Project[];
}

export const InsightsSection: React.FC<InsightsSectionProps> = ({ kpis, projects }) => {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [userContext, setUserContext] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setShowInput(false); // Esconde input durante processamento
    const results = await generateStrategicInsights(kpis, projects, userContext);
    setInsights(results);
    setLoading(false);
    setGenerated(true);
  };

  const getIcon = (type: Insight['type']) => {
    switch (type) {
      case 'strategic': return <Zap className="text-nexus-primary" size={18} />;
      case 'warning': return <AlertTriangle className="text-red-500" size={18} />;
      case 'operational': return <Lightbulb className="text-blue-400" size={18} />;
    }
  };

  const getBorderColor = (type: Insight['type']) => {
    switch (type) {
        case 'strategic': return 'border-l-nexus-primary';
        case 'warning': return 'border-l-red-500';
        case 'operational': return 'border-l-blue-400';
      }
  }

  return (
    <Card 
      title="Inteligência Estratégica AI" 
      className="h-full flex flex-col"
      action={
        <div className="flex gap-2">
            <button
                onClick={() => setShowInput(!showInput)}
                className={`p-1.5 rounded transition-colors ${showInput ? 'bg-nexus-primary text-nexus-dark' : 'text-gray-400 hover:text-white'}`}
                title="Adicionar contexto"
            >
                <MessageSquare size={14} />
            </button>
            <button 
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-3 py-1.5 bg-nexus-primaryDim hover:bg-nexus-primary/20 text-nexus-primary border border-nexus-primary/30 rounded text-xs transition-all disabled:opacity-50"
            >
            {loading ? <RefreshCw size={14} className="animate-spin" /> : <Sparkles size={14} />}
            {loading ? 'Processando...' : 'Gerar Estratégia'}
            </button>
        </div>
      }
    >
      <div className="space-y-4 flex-1 flex flex-col">
        {/* User Context Input Area */}
        {showInput && (
            <div className="animate-fadeIn mb-2">
                <textarea
                    value={userContext}
                    onChange={(e) => setUserContext(e.target.value)}
                    placeholder="Informe ao sistema: Como você está se sentindo? Qual o foco principal hoje? Ex: 'Estou cansado mas preciso entregar o Projeto X'."
                    className="w-full h-24 bg-nexus-dark border border-nexus-border rounded-lg p-3 text-xs text-gray-300 focus:border-nexus-primary focus:outline-none resize-none"
                />
            </div>
        )}

        {!generated && !loading && !showInput && (
          <div className="h-full flex flex-col items-center justify-center text-center py-8 text-gray-500">
            <Sparkles size={32} className="mb-3 text-gray-600 opacity-50" />
            <p className="text-sm max-w-xs mb-4">O sistema TIRANO aguarda comando.</p>
            <p className="text-xs text-gray-600">Clique no ícone de mensagem acima para dar contexto extra à IA.</p>
          </div>
        )}

        {loading && (
             <div className="space-y-3 py-2 animate-pulse">
                <div className="h-20 bg-gray-800/50 rounded border-l-2 border-gray-700"></div>
                <div className="h-20 bg-gray-800/50 rounded border-l-2 border-gray-700"></div>
                <div className="h-20 bg-gray-800/50 rounded border-l-2 border-gray-700"></div>
             </div>
        )}

        {generated && !loading && (
            <div className="space-y-3 overflow-y-auto max-h-[400px] custom-scrollbar pr-1">
                {insights.map((insight, idx) => (
                <div 
                    key={idx} 
                    className={`bg-nexus-dark/50 p-4 rounded-r border border-t-nexus-border border-r-nexus-border border-b-nexus-border border-l-4 ${getBorderColor(insight.type)} hover:bg-nexus-dark transition-colors`}
                >
                    <div className="flex items-start gap-3">
                    <div className="mt-0.5">{getIcon(insight.type)}</div>
                    <div>
                        <h5 className="text-sm font-semibold text-gray-200 mb-1">{insight.title}</h5>
                        <p className="text-xs text-gray-400 leading-relaxed">{insight.description}</p>
                    </div>
                    </div>
                </div>
                ))}
            </div>
        )}
      </div>
    </Card>
  );
};