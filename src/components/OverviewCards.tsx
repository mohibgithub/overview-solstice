import React from 'react';
import { ProjectItem, TransactionItem } from '../data/flowdeskData';
import {
  ArrowUpRightIcon,
  BriefcaseIcon,
  DollarIcon,
  TargetIcon,
  WalletIcon,
} from './Icons';

interface OverviewCardsProps {
  projects: ProjectItem[];
  transactions: TransactionItem[];
}

const Sparkline: React.FC<{ data: number[]; color: string; id: string }> = ({
  data,
  color,
  id,
}) => {
  const width = 200;
  const height = 34;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((val, idx) => {
    const x = (idx / (data.length - 1)) * width;
    const y = height - 4 - ((val - min) / range) * (height - 8);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const lastPt = points[points.length - 1].split(',');
  const area = `0,${height} ${points.join(' ')} ${width},${height}`;

  return (
    <div className="relative w-full h-9 mt-3">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`glass-spark-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.24" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill={`url(#glass-spark-${id})`} />
        <polyline
          fill="none"
          stroke={color}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points.join(' ')}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden="true"
        className="absolute w-2 h-2 rounded-full ring-2 ring-white dark:ring-[#1c1412]"
        style={{
          backgroundColor: color,
          right: '-2px',
          top: `${(parseFloat(lastPt[1]) / height) * 100}%`,
          transform: 'translateY(-50%)',
        }}
      />
    </div>
  );
};

export const OverviewCards: React.FC<OverviewCardsProps> = ({
  projects,
  transactions,
}) => {
  const paidRevenue = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const activeCount = projects.filter(
    (p) => p.status === 'Active' || p.status === 'In Review'
  ).length;
  const avgCompletion =
    projects.length > 0
      ? Math.round(
          projects.reduce((sum, p) => sum + p.progress, 0) / projects.length
        )
      : 0;

  const cards = [
    {
      id: 'rev',
      label: 'Collected revenue',
      value: `$${paidRevenue.toLocaleString('en-US')}`,
      delta: '+14.2%',
      color: '#f2521b',
      chipBg: 'rgba(242, 82, 27, 0.13)',
      Icon: DollarIcon,
      spark: [34, 42, 39, 48, 52, 56, 61, 66, 70, 75, 82, 88],
    },
    {
      id: 'active',
      label: 'Active projects',
      value: `${activeCount}`,
      delta: `${projects.length} total`,
      color: '#ef8f2a',
      chipBg: 'rgba(239, 143, 42, 0.15)',
      Icon: BriefcaseIcon,
      spark: [45, 48, 47, 53, 56, 55, 60, 62, 65, 67, 70, 74],
    },
    {
      id: 'budget',
      label: 'Portfolio budget',
      value: `$${(totalBudget / 1000).toFixed(1)}k`,
      delta: '+9.8%',
      color: '#10b981',
      chipBg: 'rgba(16, 185, 129, 0.14)',
      Icon: WalletIcon,
      spark: [28, 32, 38, 41, 46, 49, 54, 58, 63, 68, 72, 79],
    },
    {
      id: 'completion',
      label: 'Avg. completion',
      value: `${avgCompletion}%`,
      delta: '+5.4%',
      color: '#e11d48',
      chipBg: 'rgba(225, 29, 72, 0.11)',
      Icon: TargetIcon,
      spark: [40, 44, 47, 49, 53, 57, 60, 63, 66, 71, 74, 78],
    },
  ];

  return (
    <section
      aria-label="Key business metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
    >
      {cards.map((card) => {
        const Icon = card.Icon;
        return (
          <article
            key={card.id}
            className="gsap-panel glass-card rounded-3xl p-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border border-white/70 dark:border-white/15"
                style={{ backgroundColor: card.chipBg, color: card.color }}
              >
                <Icon className="w-5 h-5" />
              </div>

              <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold font-mono bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300">
                <ArrowUpRightIcon className="w-3.5 h-3.5" />
                <span>{card.delta}</span>
              </span>
            </div>

            <div className="mt-4">
              <p className="text-[13px] font-medium text-[#5c5049] dark:text-[#cbbcb4]">
                {card.label}
              </p>
              <p className="font-mono text-[28px] leading-tight font-bold tracking-tight text-[#1c1512] dark:text-white mt-1">
                {card.value}
              </p>
            </div>

            <Sparkline data={card.spark} color={card.color} id={card.id} />
          </article>
        );
      })}
    </section>
  );
};
