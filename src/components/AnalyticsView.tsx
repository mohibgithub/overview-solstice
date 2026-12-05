import React from 'react';
import {
  ChartPeriod,
  ProjectItem,
  TransactionItem,
} from '../data/flowdeskData';
import {
  MonthlyGoalCard,
  ProjectStatusChart,
  RevenueOverviewChart,
} from './DashboardCharts';
import { OverviewCards } from './OverviewCards';

interface AnalyticsViewProps {
  projects: ProjectItem[];
  transactions: TransactionItem[];
  period: ChartPeriod;
  onPeriodChange: (p: ChartPeriod) => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  projects,
  transactions,
  period,
  onPeriodChange,
}) => {
  const categories: ProjectItem['category'][] = [
    'Product',
    'Engineering',
    'Design',
    'Operations',
    'Marketing',
  ];

  const maxCategoryBudget = Math.max(
    ...categories.map((cat) =>
      projects
        .filter((p) => p.category === cat)
        .reduce((sum, p) => sum + p.budget, 0)
    ),
    1
  );

  return (
    <div className="space-y-5">
      <OverviewCards projects={projects} transactions={transactions} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <RevenueOverviewChart period={period} onPeriodChange={onPeriodChange} />
        <ProjectStatusChart projects={projects} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <section className="gsap-panel glass-card rounded-3xl p-6 lg:col-span-2">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
              Budget allocation by department
            </h2>
            <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
              Live investment distribution computed directly from active project records
            </p>
          </div>

          <div className="space-y-4">
            {categories.map((cat) => {
              const catProjects = projects.filter((p) => p.category === cat);
              const totalBudget = catProjects.reduce((sum, p) => sum + p.budget, 0);
              const pct = Math.round((totalBudget / maxCategoryBudget) * 100);
              return (
                <div key={cat}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#1c1512] dark:text-white">
                      {cat}{' '}
                      <span className="text-[#736155] dark:text-[#b8a79e] font-normal">
                        ({catProjects.length} projects)
                      </span>
                    </span>
                    <span className="font-mono font-bold text-[#1c1512] dark:text-white">
                      ${totalBudget.toLocaleString('en-US')}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-white/60 dark:bg-white/10 overflow-hidden p-[1px]">
                    <div
                      className="h-full rounded-full coral-gradient transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <MonthlyGoalCard projects={projects} transactions={transactions} />
      </div>
    </div>
  );
};
