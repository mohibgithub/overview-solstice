import React, { useEffect, useMemo, useState } from 'react';
import {
  ProjectItem,
  ProjectPriority,
  ProjectStatus,
} from '../data/flowdeskData';
import { Avatar } from './Avatar';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PlusIcon,
  SortIcon,
  TrashIcon,
} from './Icons';

interface ProjectsTableProps {
  projects: ProjectItem[];
  searchQuery: string;
  onAddProject: () => void;
  onEditProject: (project: ProjectItem) => void;
  onDeleteProject: (project: ProjectItem) => void;
  compactMode?: boolean;
  onViewAll?: () => void;
}

type SortKey =
  | 'name'
  | 'client'
  | 'status'
  | 'priority'
  | 'progress'
  | 'budget'
  | 'dueDate';

const STATUS_BADGE: Record<ProjectStatus, string> = {
  Active:
    'bg-emerald-500/14 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  'In Review':
    'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Completed:
    'bg-emerald-600/16 text-emerald-900 dark:bg-emerald-400/20 dark:text-emerald-200',
  'On Hold':
    'bg-rose-500/14 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
};

const PRIORITY_BADGE: Record<ProjectPriority, string> = {
  High: 'text-rose-800 dark:text-rose-300 bg-rose-500/12',
  Medium: 'text-amber-800 dark:text-amber-300 bg-amber-500/12',
  Low: 'text-[#5c5049] dark:text-[#d6c8c0] bg-[#1c1512]/[0.07] dark:bg-white/10',
};

const PRIORITY_WEIGHT: Record<ProjectPriority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const ProjectsTable: React.FC<ProjectsTableProps> = ({
  projects,
  searchQuery,
  onAddProject,
  onEditProject,
  onDeleteProject,
  compactMode = false,
  onViewAll,
}) => {
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | 'All'>('All');
  const [sortKey, setSortKey] = useState<SortKey>('dueDate');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(compactMode ? 5 : 6);

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, priorityFilter, pageSize]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = projects.filter((p) => {
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (priorityFilter !== 'All' && p.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'name':
          cmp = a.name.localeCompare(b.name);
          break;
        case 'client':
          cmp = a.client.localeCompare(b.client);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'priority':
          cmp = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
          break;
        case 'progress':
          cmp = a.progress - b.progress;
          break;
        case 'budget':
          cmp = a.budget - b.budget;
          break;
        case 'dueDate':
          cmp = a.dueDate.localeCompare(b.dueDate);
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [projects, searchQuery, statusFilter, priorityFilter, sortKey, sortDir]);

  const totalItems = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginatedRows = filteredAndSorted.slice(startIdx, startIdx + pageSize);

  return (
    <section
      className={`gsap-panel glass-card rounded-3xl p-6 flex flex-col justify-between ${
        compactMode ? 'lg:col-span-2' : ''
      }`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
            {compactMode ? 'Active projects' : 'Projects management'}
          </h2>
          <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
            Track milestones, budgets, and delivery status
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-sm font-semibold text-[#d8410f] dark:text-[#ff9c78] hover:text-[#f2521b] transition-colors whitespace-nowrap px-2 py-1 rounded-xl hover:bg-white/50 dark:hover:bg-white/10"
            >
              View all →
            </button>
          )}
          <button
            type="button"
            onClick={onAddProject}
            className="h-9 px-3.5 rounded-2xl coral-gradient coral-glow text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Add project</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/65 dark:border-white/10">
        <div
          role="group"
          aria-label="Filter projects by status"
          className="flex flex-wrap items-center gap-1 p-1 rounded-2xl glass-soft"
        >
          {(['All', 'Active', 'In Review', 'Completed', 'On Hold'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'coral-gradient text-white'
                    : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              setPriorityFilter(e.target.value as ProjectPriority | 'All')
            }
            className="h-9 px-3 rounded-xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
          >
            <option value="All" className="text-[#1c1512]">All Priorities</option>
            <option value="High" className="text-[#1c1512]">High Priority</option>
            <option value="Medium" className="text-[#1c1512]">Medium Priority</option>
            <option value="Low" className="text-[#1c1512]">Low Priority</option>
          </select>

          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            className="h-9 px-2.5 rounded-xl text-xs font-mono font-semibold glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
          >
            <option value={5} className="text-[#1c1512]">5 / page</option>
            <option value={6} className="text-[#1c1512]">6 / page</option>
            <option value={10} className="text-[#1c1512]">10 / page</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-2 px-2 mt-2">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/70 dark:border-white/10">
              {(
                [
                  { key: 'name', label: 'Project', align: 'left' },
                  { key: 'client', label: 'Client & Lead', align: 'left' },
                  { key: 'status', label: 'Status', align: 'left' },
                  { key: 'priority', label: 'Priority', align: 'left' },
                  { key: 'progress', label: 'Progress', align: 'left' },
                  { key: 'budget', label: 'Budget', align: 'right' },
                  { key: 'dueDate', label: 'Due Date', align: 'left' },
                ] as const
              ).map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#736155] dark:text-[#b8a79e] ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className="inline-flex items-center hover:text-[#1c1512] dark:hover:text-white transition-colors"
                  >
                    <span>{col.label}</span>
                    <SortIcon active={sortKey === col.key} dir={sortDir} />
                  </button>
                </th>
              ))}
              <th className="py-3 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#736155] dark:text-[#b8a79e] text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/60 dark:divide-white/10">
            {paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center">
                  <p className="text-sm font-semibold text-[#1c1512] dark:text-white">
                    No projects match your current filters
                  </p>
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('All');
                        setPriorityFilter('All');
                      }}
                      className="px-3.5 py-1.5 rounded-xl glass-soft text-xs font-semibold text-[#1c1512] dark:text-white"
                    >
                      Reset filters
                    </button>
                    <button
                      type="button"
                      onClick={onAddProject}
                      className="px-3.5 py-1.5 rounded-xl coral-gradient text-white text-xs font-semibold"
                    >
                      + New project
                    </button>
                  </div>
                </td>
              </tr>
            ) : (
              paginatedRows.map((project) => (
                <tr
                  key={project.id}
                  className="group hover:bg-white/45 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <td className="py-3 px-2 pr-3">
                    <p className="text-sm font-semibold text-[#1c1512] dark:text-white">
                      {project.name}
                    </p>
                    <p className="text-xs font-mono text-[#736155] dark:text-[#b8a79e]">
                      {project.id} · {project.category}
                    </p>
                  </td>

                  <td className="py-3 px-2 pr-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar
                        src={project.ownerAvatar}
                        alt={project.owner}
                        initials={project.ownerInitials}
                        sizeClass="w-8 h-8 text-[11px]"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#1c1512] dark:text-white truncate">
                          {project.client}
                        </p>
                        <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] truncate">
                          {project.owner}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_BADGE[project.status]
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>

                  <td className="py-3 px-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-lg px-2 py-0.5 text-xs font-semibold ${
                        PRIORITY_BADGE[project.priority]
                      }`}
                    >
                      {project.priority}
                    </span>
                  </td>

                  <td className="py-3 px-2 w-36">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 rounded-full bg-white/65 dark:bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full coral-gradient transition-all duration-300"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#1c1512] dark:text-white w-9 text-right">
                        {project.progress}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-2 text-right font-mono text-sm font-bold text-[#1c1512] dark:text-white whitespace-nowrap">
                    ${project.budget.toLocaleString('en-US')}
                  </td>

                  <td className="py-3 px-2 font-mono text-xs text-[#5c5049] dark:text-[#cbbcb4] whitespace-nowrap">
                    {project.dueDate}
                  </td>

                  <td className="py-3 px-2 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditProject(project)}
                        title={`Edit ${project.name}`}
                        aria-label={`Edit ${project.name}`}
                        className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#d8410f] dark:hover:text-[#ff9c78] hover:bg-white/65 dark:hover:bg-white/10 transition-colors"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteProject(project)}
                        title={`Delete ${project.name}`}
                        aria-label={`Delete ${project.name}`}
                        className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-500/12 transition-colors"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2 border-t border-white/60 dark:border-white/10">
        <p className="text-xs font-mono text-[#5c5049] dark:text-[#cbbcb4]">
          {totalItems === 0
            ? 'Showing 0 results'
            : `Showing ${startIdx + 1}–${Math.min(startIdx + pageSize, totalItems)} of ${totalItems}`}
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 px-2.5 rounded-xl glass-soft text-xs font-semibold text-[#1c1512] dark:text-white disabled:opacity-40 inline-flex items-center gap-1"
          >
            <ChevronLeftIcon className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setPage(pageNum)}
              className={`w-8 h-8 rounded-xl font-mono text-xs font-semibold transition-colors ${
                safePage === pageNum
                  ? 'coral-gradient text-white'
                  : 'text-[#5c5049] dark:text-[#cbbcb4] hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="h-8 px-2.5 rounded-xl glass-soft text-xs font-semibold text-[#1c1512] dark:text-white disabled:opacity-40 inline-flex items-center gap-1"
          >
            <span>Next</span>
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
};
