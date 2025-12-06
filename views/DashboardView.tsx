
import React from 'react';
import { KPISection } from '../components/KPISection';
import { ChartsSection } from '../components/ChartsSection';
import { TimelineSection } from '../components/TimelineSection';
import { InsightsSection } from '../components/InsightsSection';
import { useApp } from '../context/AppContext';

export const DashboardView: React.FC = () => {
  const { projects, kpis } = useApp();

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Section 1: KPI Cards */}
      <KPISection data={kpis} />
      
      {/* Section 2: Visual Analytics */}
      <ChartsSection 
        lineData={[]} 
        barData={[]} 
        radialData={[]} 
      />
      
      {/* Section 3: Bottom Grid (Timeline + AI Insights) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <TimelineSection projects={projects} />
        </div>
        <div className="lg:col-span-5">
          <InsightsSection kpis={kpis} projects={projects} />
        </div>
      </div>
    </div>
  );
};
