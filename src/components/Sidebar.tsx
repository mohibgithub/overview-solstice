import React from 'react';
import { CURRENT_USER, NavTab } from '../data/flowdeskData';
import { Avatar } from './Avatar';
import {
  ChartIcon,
  ClientsIcon,
  CloseIcon,
  HelpCircleIcon,
  OverviewIcon,
  ProjectsIcon,
  ReceiptIcon,
  SettingsIcon,
  SunLogoIcon,
  TasksIcon,
  TeamIcon,
} from './Icons';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenHelp: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  mobileOpen,
  onCloseMobile,
  onOpenHelp,
}) => {
  const navItems: {
    id: NavTab;
    label: string;
    Icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'overview', label: 'Overview', Icon: OverviewIcon },
    { id: 'projects', label: 'Projects', Icon: ProjectsIcon },
    { id: 'tasks', label: 'Tasks', Icon: TasksIcon },
    { id: 'clients', label: 'Clients', Icon: ClientsIcon },
    { id: 'team', label: 'Team', Icon: TeamIcon },
    { id: 'transactions', label: 'Transactions', Icon: ReceiptIcon },
    { id: 'analytics', label: 'Analytics', Icon: ChartIcon },
    { id: 'settings', label: 'Settings', Icon: SettingsIcon },
  ];

  return (
    <>
      {/* Slim Sticky Glass Left Icon Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex flex-col items-center justify-between w-[76px] shrink-0 glass-card rounded-3xl py-3.5 sticky top-4 h-[calc(100vh-2rem)] z-30"
      >
        <div className="flex flex-col items-center gap-4 w-full min-h-0">
          <button
            type="button"
            onClick={() => onSelectTab('overview')}
            title="FlowDesk — Overview"
            aria-label="FlowDesk Home"
            className="w-11 h-11 rounded-2xl coral-gradient coral-glow flex items-center justify-center text-white shrink-0 transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2521b]"
          >
            <SunLogoIcon className="w-5.5 h-5.5" />
          </button>

          <nav className="flex flex-col items-center gap-1.5 w-full px-3 overflow-y-auto">
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  title={label}
                  aria-label={label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2521b] ${
                    isActive
                      ? 'coral-gradient text-white coral-glow'
                      : 'text-[#5c5049] dark:text-[#d6c8c0] hover:text-[#1c1512] dark:hover:text-white hover:bg-white/65 dark:hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-[19px] h-[19px]" />
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom: Help icon + User avatar */}
        <div className="flex flex-col items-center gap-2.5 w-full px-3 pt-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHelp}
            title="Workspace Shortcuts & Guide"
            aria-label="Workspace shortcuts and guide"
            className="w-10 h-10 rounded-2xl flex items-center justify-center text-[#5c5049] dark:text-[#d6c8c0] hover:text-[#1c1512] dark:hover:text-white hover:bg-white/65 dark:hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2521b]"
          >
            <HelpCircleIcon className="w-[19px] h-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            title={`${CURRENT_USER.name} — ${CURRENT_USER.role}`}
            aria-label="Workspace settings"
            className="rounded-full p-0.5 ring-2 ring-white/80 dark:ring-white/20 hover:ring-[#f2521b]/60 transition-all"
          >
            <Avatar
              src={CURRENT_USER.avatarUrl}
              alt={CURRENT_USER.name}
              initials={CURRENT_USER.initials}
              sizeClass="w-9 h-9 text-xs"
            />
          </button>
        </div>
      </aside>

      {/* Mobile Glass Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 md:hidden flex bg-[#1c1512]/30 backdrop-blur-sm"
          onClick={onCloseMobile}
        >
          <div
            className="w-72 h-full glass-popover p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#1c1512]/10 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl coral-gradient flex items-center justify-center text-white">
                    <SunLogoIcon className="w-5 h-5" />
                  </span>
                  <span className="font-display font-bold text-base text-[#1c1512] dark:text-white">
                    FlowDesk
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="w-9 h-9 rounded-2xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#d6c8c0]"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>

              <nav className="mt-4 space-y-1">
                {navItems.map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        onSelectTab(id);
                        onCloseMobile();
                      }}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                        active
                          ? 'coral-gradient text-white coral-glow'
                          : 'text-[#1c1512] dark:text-[#f7f2ef] hover:bg-white/60 dark:hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-[#1c1512]/10 dark:border-white/10 mt-4">
              <Avatar
                src={CURRENT_USER.avatarUrl}
                alt={CURRENT_USER.name}
                initials={CURRENT_USER.initials}
                sizeClass="w-9 h-9 text-xs"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1c1512] dark:text-white truncate">
                  {CURRENT_USER.name}
                </p>
                <p className="text-xs text-[#5c5049] dark:text-[#c7b8b0] truncate">
                  {CURRENT_USER.role}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
