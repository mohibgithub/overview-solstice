import React, { useEffect, useRef, useState } from 'react';
import { ChartPeriod } from '../data/flowdeskData';
import {
  BellIcon,
  CalendarIcon,
  ChevronDownIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
  SunLogoIcon,
} from './Icons';

interface TopBarProps {
  title: string;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  period: ChartPeriod;
  onPeriodChange: (p: ChartPeriod) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenNewProject: () => void;
  onOpenMobileNav: () => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  unreadAlerts: number;
  onClearAlerts: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  searchQuery,
  onSearchChange,
  period,
  onPeriodChange,
  theme,
  onToggleTheme,
  onOpenNewProject,
  onOpenMobileNav,
  searchInputRef,
  unreadAlerts,
  onClearAlerts,
}) => {
  const [periodOpen, setPeriodOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const periodRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const t = e.target as Node;
      if (periodRef.current && !periodRef.current.contains(t)) setPeriodOpen(false);
      if (bellRef.current && !bellRef.current.contains(t)) setBellOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  return (
    <header className="sticky top-4 z-20 glass-card rounded-3xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
      {/* Left: Single-line title only */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="md:hidden w-10 h-10 rounded-2xl glass-soft flex items-center justify-center text-[#1c1512] dark:text-white shrink-0"
        >
          <MenuIcon className="w-5 h-5" />
        </button>

        <div className="md:hidden w-9 h-9 rounded-xl coral-gradient flex items-center justify-center text-white shrink-0">
          <SunLogoIcon className="w-4.5 h-4.5" />
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#1c1512] dark:text-white whitespace-nowrap">
          {title}
        </h1>
      </div>

      {/* Right: Strictly one horizontal row */}
      <div className="flex items-center gap-2 sm:gap-2.5 flex-nowrap min-w-0 justify-end">
        {/* Glass Search */}
        <label className="hidden sm:flex relative items-center h-[42px] w-44 md:w-52 lg:w-64 glass-soft rounded-2xl px-3 gap-2 focus-within:ring-2 focus-within:ring-[#f2521b]/60 shrink-1 min-w-[140px]">
          <SearchIcon className="w-4 h-4 text-[#736155] dark:text-[#b8a79e] shrink-0" />
          <input
            ref={searchInputRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            aria-label="Search projects, clients, or invoices"
            className="w-full bg-transparent text-sm text-[#1c1512] dark:text-white placeholder-[#736155] dark:placeholder-[#b8a79e] focus:outline-none min-w-0"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs font-medium text-[#5c5049] dark:text-[#d6c8c0] hover:text-[#1c1512] dark:hover:text-white shrink-0"
            >
              Clear
            </button>
          ) : (
            <kbd className="hidden lg:inline-flex items-center font-mono text-[11px] font-medium text-[#5c5049] dark:text-[#d6c8c0] bg-white/65 dark:bg-white/10 border border-white/80 dark:border-white/15 rounded-lg px-1.5 py-0.5 shrink-0">
              ⌘K
            </kbd>
          )}
        </label>

        {/* Date range pill */}
        <div ref={periodRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setPeriodOpen((v) => !v);
              setBellOpen(false);
            }}
            aria-expanded={periodOpen}
            className="h-[42px] glass-soft rounded-2xl px-3 flex items-center gap-2 text-xs sm:text-sm font-medium text-[#1c1512] dark:text-white hover:bg-white/75 dark:hover:bg-white/15 transition-colors whitespace-nowrap"
          >
            <CalendarIcon className="w-4 h-4 text-[#f2521b] shrink-0" />
            <span className="hidden md:inline">
              {period === '12m' ? 'Last 12 months' : 'Last 6 months'}
            </span>
            <span className="md:hidden font-mono">{period.toUpperCase()}</span>
            <ChevronDownIcon className="w-3.5 h-3.5 text-[#5c5049] dark:text-[#cbbcb4]" />
          </button>

          {periodOpen && (
            <div className="absolute right-0 mt-2 w-44 glass-popover rounded-2xl p-1.5 z-40">
              {(
                [
                  { id: '6m', label: 'Last 6 months' },
                  { id: '12m', label: 'Last 12 months' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onPeriodChange(opt.id);
                    setPeriodOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    period === opt.id
                      ? 'bg-[#f2521b] text-white'
                      : 'text-[#1c1512] dark:text-[#f7f2ef] hover:bg-white/70 dark:hover:bg-white/10'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Light / Dark Glass Toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Glass' : 'Switch to Dark Glass'}
          aria-label={theme === 'dark' ? 'Switch to Light Glass' : 'Switch to Dark Glass'}
          className="w-[42px] h-[42px] glass-soft rounded-2xl flex items-center justify-center text-[#1c1512] dark:text-amber-300 hover:bg-white/75 dark:hover:bg-white/15 transition-colors shrink-0"
        >
          {theme === 'dark' ? (
            <SunIcon className="w-[18px] h-[18px]" />
          ) : (
            <MoonIcon className="w-[18px] h-[18px]" />
          )}
        </button>

        {/* Notification Bell */}
        <div ref={bellRef} className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setBellOpen((v) => !v);
              setPeriodOpen(false);
            }}
            aria-label="Notifications"
            className="relative w-[42px] h-[42px] glass-soft rounded-2xl flex items-center justify-center text-[#1c1512] dark:text-white hover:bg-white/75 dark:hover:bg-white/15 transition-colors"
          >
            <BellIcon className="w-[18px] h-[18px]" />
            {unreadAlerts > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#f2521b] ring-2 ring-white dark:ring-[#1c1412]"
              />
            )}
          </button>

          {bellOpen && (
            <div className="absolute right-0 mt-2 w-72 glass-popover rounded-2xl p-3.5 z-40">
              <div className="flex items-center justify-between pb-2 border-b border-[#1c1512]/10 dark:border-white/10">
                <span className="font-display text-sm font-bold text-[#1c1512] dark:text-white">
                  Activity
                </span>
                <button
                  type="button"
                  onClick={onClearAlerts}
                  className="text-xs font-semibold text-[#d8410f] dark:text-[#ff8f66]"
                >
                  {unreadAlerts > 0 ? 'Mark read' : 'All caught up'}
                </button>
              </div>
              <ul className="mt-2 space-y-2.5 text-xs">
                <li>
                  <p className="font-semibold text-[#1c1512] dark:text-white">
                    Northstar invoice settled
                  </p>
                  <p className="text-[#5c5049] dark:text-[#cbbcb4]">
                    $14,250.00 cleared for Checkout Pipeline Redesign.
                  </p>
                </li>
                <li>
                  <p className="font-semibold text-[#1c1512] dark:text-white">
                    Warehouse Inventory Sync
                  </p>
                  <p className="text-[#5c5049] dark:text-[#cbbcb4]">
                    Moved to In Review at 92% completion.
                  </p>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* New Project Coral Button */}
        <button
          type="button"
          onClick={onOpenNewProject}
          className="h-[42px] px-3.5 rounded-2xl coral-gradient coral-glow text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
        >
          <PlusIcon className="w-4 h-4" />
          <span className="hidden sm:inline">New Project</span>
        </button>
      </div>
    </header>
  );
};
