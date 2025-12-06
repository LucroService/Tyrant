import React from 'react';
import { Card } from './Card';
import { KPI } from '../types';
import { ArrowUpRight, ArrowDownRight, Target, Activity, CheckCircle, Clock } from 'lucide-react';

interface KPISectionProps {
  data: KPI[];
}

const IconMap = {
  target: Target,
  activity: Activity,
  check: CheckCircle,
  clock: Clock
};

export const KPISection: React.FC<KPISectionProps> = ({ data }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-6 md:mb-8">
      {data.map((kpi) => {
        const Icon = IconMap[kpi.icon];
        const isPositive = kpi.change >= 0;

        return (
          <Card key={kpi.id} className="relative overflow-hidden">
            <div className="flex justify-between items-start mb-2 md:mb-4">
              <div className="p-1.5 md:p-2 bg-nexus-card border border-nexus-border rounded text-nexus-primary">
                <Icon size={16} className="md:w-5 md:h-5" />
              </div>
              <div className={`flex items-center text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded ${isPositive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                {isPositive ? <ArrowUpRight size={10} className="mr-0.5" /> : <ArrowDownRight size={10} className="mr-0.5" />}
                {Math.abs(kpi.change)}%
              </div>
            </div>
            
            <div>
              <p className="text-gray-500 text-[10px] md:text-xs uppercase tracking-wider font-medium mb-0.5 truncate">{kpi.label}</p>
              <h4 className="text-lg md:text-2xl font-bold text-white font-mono">{kpi.value}</h4>
            </div>

            {/* Background decoration */}
            <div className="absolute -bottom-4 -right-4 text-nexus-border opacity-20 transform rotate-12">
              <Icon size={60} className="md:w-20 md:h-20" />
            </div>
          </Card>
        );
      })}
    </div>
  );
};