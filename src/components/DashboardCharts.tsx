import React, { useMemo, useState } from 'react';
import {
  ChartPeriod,
  MONTHLY_REVENUE_SERIES,
  ProjectItem,
  ProjectStatus,
  TransactionItem,
} from '../data/flowdeskData';

interface RevenueChartProps {
  period: ChartPeriod;
  onPeriodChange: (period: ChartPeriod) => void;
}

export const RevenueOverviewChart: React.FC<RevenueChartProps> = ({
  period,
  onPeriodChange,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showExpenses, setShowExpenses] = useState(true);

  const series = useMemo(
    () => (period === '6m' ? MONTHLY_REVENUE_SERIES.slice(-6) : MONTHLY_REVENUE_SERIES),
    [period]
  );

  const svgWidth = 600;
  const svgHeight = 225;
  const padTop = 18;
  const padBottom = 14;

  const { maxVal, revCoords, expCoords, revPath, revArea, expPath } = useMemo(() => {
    const all = series.flatMap((d) => [d.revenue, d.expenses]);
    const rawMax = Math.max(...all);
    const paddedMax = Math.ceil((rawMax * 1.1) / 10000) * 10000;
    const minVal = 20000;
    const span = paddedMax - minVal || 1;

    const toY = (val: number) =>
      svgHeight - padBottom - ((val - minVal) / span) * (svgHeight - padTop - padBottom);

    const rCoords = series.map((d, idx) => ({
      x: (idx / Math.max(series.length - 1, 1)) * svgWidth,
      y: toY(d.revenue),
    }));

    const eCoords = series.map((d, idx) => ({
      x: (idx / Math.max(series.length - 1, 1)) * svgWidth,
      y: toY(d.expenses),
    }));

    const buildSmooth = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      let p = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const midX = ((pts[i].x + pts[i + 1].x) / 2).toFixed(1);
        p += ` C ${midX} ${pts[i].y.toFixed(1)}, ${midX} ${pts[i + 1].y.toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
      }
      return p;
    };

    const rPath = buildSmooth(rCoords);
    const ePath = buildSmooth(eCoords);

    return {
      maxVal: paddedMax,
      revCoords: rCoords,
      expCoords: eCoords,
      revPath: rPath,
      revArea: `${rPath} L ${svgWidth} ${svgHeight} L 0 ${svgHeight} Z`,
      expPath: ePath,
    };
  }, [series]);

  const highlightIdx = hoveredIdx ?? Math.max(series.length - 4, 0);
  const endIdx = series.length - 1;
  const activeItem = hoveredIdx !== null ? series[hoveredIdx] : null;
  const activeCoord = hoveredIdx !== null ? revCoords[hoveredIdx] : null;

  return (
    <section className="gsap-panel glass-card rounded-3xl p-6 flex flex-col justify-between lg:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
            Revenue over time
          </h2>
          <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
            Monthly gross billings vs operating spend
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl glass-soft text-xs font-medium text-[#1c1512] dark:text-white">
            <span className="w-2.5 h-2.5 rounded-full bg-[#f2521b]" aria-hidden="true" />
            <span>Revenue</span>
          </span>

          <button
            type="button"
            onClick={() => setShowExpenses((v) => !v)}
            aria-pressed={showExpenses}
            className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl glass-soft text-xs font-medium transition-opacity ${
              showExpenses
                ? 'opacity-100 text-[#1c1512] dark:text-white'
                : 'opacity-45 text-[#736155]'
            }`}
          >
            <span className="w-3 border-t-2 border-dashed border-[#ef8f2a]" aria-hidden="true" />
            <span>Expenses</span>
          </button>

          <div className="flex items-center p-1 rounded-xl glass-soft">
            {(['6m', '12m'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPeriodChange(p)}
                className={`px-2.5 py-1 rounded-lg font-mono text-xs font-semibold transition-colors ${
                  period === p
                    ? 'coral-gradient text-white'
                    : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="relative mt-6 h-[225px] w-full select-none">
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between py-2">
          <span className="font-mono text-[10px] text-[#736155] dark:text-[#a8978e]">
            ${Math.round(maxVal / 1000)}k
          </span>
          <span className="font-mono text-[10px] text-[#736155] dark:text-[#a8978e]">
            ${Math.round((maxVal + 20000) / 2000)}k
          </span>
          <span className="font-mono text-[10px] text-[#736155] dark:text-[#a8978e]">
            $20k
          </span>
        </div>

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          preserveAspectRatio="none"
          className="w-full h-full overflow-visible"
          role="img"
          aria-label="Revenue and operating spend area chart"
        >
          <defs>
            <linearGradient id="glassRevFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f2521b" stopOpacity="0.28" />
              <stop offset="70%" stopColor="#ff9d7a" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#f2521b" stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.18, 0.45, 0.72].map((ratio, idx) => (
            <line
              key={idx}
              x1="0"
              y1={svgHeight * ratio}
              x2={svgWidth}
              y2={svgHeight * ratio}
              stroke="currentColor"
              className="text-[#1c1512]/[0.07] dark:text-white/[0.08]"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {showExpenses && (
            <path
              d={expPath}
              fill="none"
              stroke="#ef8f2a"
              strokeWidth="2.2"
              strokeDasharray="6 6"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          )}

          <path d={revArea} fill="url(#glassRevFill)" />
          <path
            d={revPath}
            fill="none"
            stroke="#f2521b"
            strokeWidth="2.8"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Non-stretched markers */}
        <div className="absolute inset-0 pointer-events-none">
          {hoveredIdx !== null && activeCoord && (
            <div
              className="absolute top-0 bottom-0 w-px bg-[#f2521b]/25"
              style={{ left: `${(activeCoord.x / svgWidth) * 100}%` }}
            />
          )}

          {/* White-ringed highlight point */}
          <div
            className="absolute w-3.5 h-3.5 rounded-full bg-white dark:bg-[#1c1412] border-[3px] border-[#f2521b] shadow-sm transition-all duration-150"
            style={{
              left: `${(revCoords[highlightIdx].x / svgWidth) * 100}%`,
              top: `${(revCoords[highlightIdx].y / svgHeight) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />

          {/* Solid coral end point */}
          <div
            className="absolute w-3 h-3 rounded-full bg-[#f2521b] ring-2 ring-white dark:ring-[#1c1412] shadow-sm"
            style={{
              left: `${(revCoords[endIdx].x / svgWidth) * 100}%`,
              top: `${(revCoords[endIdx].y / svgHeight) * 100}%`,
              transform: 'translate(-50%, -50%)',
            }}
          />

          {hoveredIdx !== null && showExpenses && (
            <div
              className="absolute w-2.5 h-2.5 rounded-full bg-[#ef8f2a] ring-2 ring-white dark:ring-[#1c1412]"
              style={{
                left: `${(expCoords[hoveredIdx].x / svgWidth) * 100}%`,
                top: `${(expCoords[hoveredIdx].y / svgHeight) * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}
        </div>

        {/* Hover columns */}
        <div
          className="absolute inset-0 grid"
          style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
        >
          {series.map((pt, idx) => (
            <button
              key={pt.month}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              aria-label={`${pt.month}: Revenue $${pt.revenue.toLocaleString()}, Expenses $${pt.expenses.toLocaleString()}`}
              className="h-full w-full cursor-crosshair focus:outline-none"
            />
          ))}
        </div>

        {/* Glass Tooltip */}
        {activeItem && activeCoord && (
          <div
            className="pointer-events-none absolute top-2 z-20 glass-popover rounded-2xl px-3.5 py-2.5 text-xs min-w-[162px]"
            style={{
              left: `clamp(10px, ${(activeCoord.x / svgWidth) * 100}%, calc(100% - 176px))`,
            }}
          >
            <p className="font-display font-bold text-[#1c1512] dark:text-white mb-1">
              {activeItem.month}
            </p>
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#5c5049] dark:text-[#cbbcb4]">Revenue</span>
              <span className="font-mono font-semibold text-[#d8410f] dark:text-[#ff8f66]">
                ${activeItem.revenue.toLocaleString()}
              </span>
            </div>
            {showExpenses && (
              <div className="flex items-center justify-between gap-4 mt-0.5">
                <span className="text-[#5c5049] dark:text-[#cbbcb4]">Expenses</span>
                <span className="font-mono font-semibold text-[#b45309] dark:text-amber-300">
                  ${activeItem.expenses.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Month Labels */}
      <div
        className="grid pt-3 border-t border-white/60 dark:border-white/10 mt-2"
        style={{ gridTemplateColumns: `repeat(${series.length}, minmax(0, 1fr))` }}
      >
        {series.map((pt, idx) => (
          <span
            key={pt.month}
            className={`text-center font-mono text-[11px] ${
              hoveredIdx === idx
                ? 'text-[#f2521b] font-semibold'
                : 'text-[#736155] dark:text-[#b8a79e]'
            }`}
          >
            {pt.month}
          </span>
        ))}
      </div>
    </section>
  );
};

interface ProjectStatusChartProps {
  projects: ProjectItem[];
}

const STATUS_META: { status: ProjectStatus; color: string }[] = [
  { status: 'Active', color: '#f2521b' },
  { status: 'In Review', color: '#ef8f2a' },
  { status: 'Completed', color: '#10b981' },
  { status: 'On Hold', color: '#fb7185' },
];

export const ProjectStatusChart: React.FC<ProjectStatusChartProps> = ({ projects }) => {
  const [hoveredStatus, setHoveredStatus] = useState<ProjectStatus | null>(null);

  const total = projects.length;
  const size = 196;
  const strokeWidth = 26;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulative = 0;
  const segments = STATUS_META.map((meta) => {
    const count = projects.filter((p) => p.status === meta.status).length;
    const percent = total > 0 ? (count / total) * 100 : 0;
    const start = cumulative;
    cumulative += percent;

    const drawPercent = percent > 0 ? Math.max(percent - 1.5, 1) : 0;
    const dashLen = (drawPercent / 100) * circumference;
    const dashGap = circumference - dashLen;
    const offset = -((start / 100) * circumference);

    return {
      ...meta,
      count,
      percent: Math.round(percent),
      dashArray: `${dashLen.toFixed(2)} ${dashGap.toFixed(2)}`,
      dashOffset: offset.toFixed(2),
    };
  });

  const activeSegment = segments.find((s) => s.status === hoveredStatus);

  return (
    <section className="gsap-panel glass-card rounded-3xl p-6 flex flex-col justify-between lg:col-span-1">
      <div>
        <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
          Project breakdown
        </h2>
        <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
          Live distribution across {total} projects
        </p>
      </div>

      {/* Centered SVG Donut */}
      <div className="relative flex items-center justify-center my-5">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90 overflow-visible"
          role="img"
          aria-label={`Project breakdown donut showing ${total} total projects`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-white/55 dark:text-white/10"
            strokeWidth={strokeWidth}
          />

          {segments.map((seg) =>
            seg.count > 0 ? (
              <circle
                key={seg.status}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={hoveredStatus === seg.status ? strokeWidth + 3 : strokeWidth}
                strokeLinecap="round"
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                onMouseEnter={() => setHoveredStatus(seg.status)}
                onMouseLeave={() => setHoveredStatus(null)}
                className="cursor-pointer transition-all duration-150"
                style={{
                  opacity:
                    hoveredStatus !== null && hoveredStatus !== seg.status ? 0.35 : 1,
                }}
              />
            ) : null
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-6">
          <span className="font-mono text-[28px] font-bold text-[#1c1512] dark:text-white leading-none">
            {activeSegment ? activeSegment.count : total}
          </span>
          <span className="text-xs font-medium text-[#5c5049] dark:text-[#cbbcb4] mt-1.5">
            {activeSegment
              ? `${activeSegment.status} (${activeSegment.percent}%)`
              : 'projects'}
          </span>
        </div>
      </div>

      {/* Legend */}
      <ul className="space-y-2 pt-3 border-t border-white/60 dark:border-white/10">
        {segments.map((seg) => (
          <li key={seg.status}>
            <button
              type="button"
              onMouseEnter={() => setHoveredStatus(seg.status)}
              onMouseLeave={() => setHoveredStatus(null)}
              className="w-full flex items-center justify-between px-2 py-1 rounded-xl text-sm hover:bg-white/50 dark:hover:bg-white/10 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-[#1c1512] dark:text-white font-medium">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: seg.color }}
                  aria-hidden="true"
                />
                <span>{seg.status}</span>
              </span>
              <span className="font-mono text-xs font-semibold text-[#1c1512] dark:text-white">
                {seg.percent}%
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

interface MonthlyGoalCardProps {
  projects: ProjectItem[];
  transactions: TransactionItem[];
}

export const MonthlyGoalCard: React.FC<MonthlyGoalCardProps> = ({
  projects,
  transactions,
}) => {
  const paidTotal = transactions
    .filter((t) => t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);
  const target = 90000;
  const percent = Math.min(100, Math.round((paidTotal / target) * 100));

  const avgProgress =
    projects.length > 0
      ? Math.round(
          projects.reduce((sum, p) => sum + p.progress, 0) / projects.length
        )
      : 0;
  const completedRatio =
    projects.length > 0
      ? Math.round(
          (projects.filter((p) => p.status === 'Completed' || p.status === 'In Review')
            .length /
            projects.length) *
            100
        )
      : 0;

  const size = 160;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  const subMetrics = [
    { label: 'Delivery velocity', percent: avgProgress },
    { label: 'Milestone sign-off', percent: Math.max(completedRatio, 42) },
    { label: 'Client retention', percent: 94 },
  ];

  return (
    <section className="gsap-panel glass-card rounded-3xl p-6 flex flex-col justify-between lg:col-span-1">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
            Monthly goal
          </h2>
          <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold font-mono bg-[#f2521b]/14 text-[#b8380b] dark:bg-[#f2521b]/25 dark:text-[#ff9c78]">
            {percent}%
          </span>
        </div>
        <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5 font-mono">
          ${(paidTotal / 1000).toFixed(1)}k of $90k target
        </p>
      </div>

      {/* Centered Radial Progress Ring */}
      <div className="relative flex items-center justify-center my-5">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Monthly goal ${percent}% on track`}
        >
          <defs>
            <linearGradient id="glassGoalRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f2521b" />
              <stop offset="100%" stopColor="#ef8f2a" />
            </linearGradient>
          </defs>

          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-white/58 dark:text-white/10"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#glassGoalRing)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="font-mono text-3xl font-bold tracking-tight text-[#1c1512] dark:text-white leading-none">
            {percent}%
          </span>
          <span className="text-xs font-medium text-[#5c5049] dark:text-[#cbbcb4] mt-1.5">
            {percent >= 70 ? 'on track' : 'in progress'}
          </span>
        </div>
      </div>

      {/* Gradient Progress Bars */}
      <div className="space-y-3.5 pt-3 border-t border-white/60 dark:border-white/10">
        {subMetrics.map((m) => (
          <div key={m.label}>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-medium text-[#1c1512] dark:text-white">
                {m.label}
              </span>
              <span className="font-mono font-semibold text-[#1c1512] dark:text-white">
                {m.percent}%
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/60 dark:bg-white/10 overflow-hidden p-[1px]">
              <div
                className="h-full rounded-full coral-gradient transition-all duration-500"
                style={{ width: `${m.percent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
