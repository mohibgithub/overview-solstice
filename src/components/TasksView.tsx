import React, { useMemo, useRef, useState } from 'react';
import {
  ProjectPriority,
  TaskItem,
  TaskStatus,
} from '../data/flowdeskData';
import { useModalEntrance } from '../hooks/useGsapTransition';
import { Avatar } from './Avatar';
import { ChevronDownIcon, CloseIcon, PencilIcon, PlusIcon, TrashIcon } from './Icons';

interface TasksViewProps {
  tasks: TaskItem[];
  searchQuery: string;
  onSaveTask: (data: Omit<TaskItem, 'id' | 'assigneeInitials'> & { id?: string }) => void;
  onMoveStatus: (taskId: string, nextStatus: TaskStatus) => void;
  onDeleteTask: (task: TaskItem) => void;
}

const COLUMNS: { status: TaskStatus; dotColor: string }[] = [
  { status: 'Backlog', dotColor: '#736155' },
  { status: 'In Progress', dotColor: '#f2521b' },
  { status: 'Review', dotColor: '#ef8f2a' },
  { status: 'Done', dotColor: '#10b981' },
];

const PRIORITY_STYLE: Record<ProjectPriority, string> = {
  High: 'bg-rose-500/14 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
  Medium: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Low: 'bg-[#1c1512]/[0.07] text-[#5c5049] dark:bg-white/10 dark:text-[#cbbcb4]',
};

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  searchQuery,
  onSaveTask,
  onMoveStatus,
  onDeleteTask,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<ProjectPriority | 'All'>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);

  const [title, setTitle] = useState('');
  const [project, setProject] = useState('Checkout Pipeline Redesign');
  const [assignee, setAssignee] = useState('Marcus Bellamy');
  const [status, setStatus] = useState<TaskStatus>('In Progress');
  const [priority, setPriority] = useState<ProjectPriority>('High');
  const [dueDate, setDueDate] = useState('2026-12-12');
  const [errors, setErrors] = useState<{ title?: string; project?: string; dueDate?: string }>({});

  const modalCardRef = useRef<HTMLDivElement>(null);
  useModalEntrance(modalCardRef, modalOpen);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((t) => {
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.project.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q)
      );
    });
  }, [tasks, searchQuery, priorityFilter]);

  const openCreate = (defaultStatus: TaskStatus = 'Backlog') => {
    setEditingTask(null);
    setTitle('');
    setProject('Checkout Pipeline Redesign');
    setAssignee('Marcus Bellamy');
    setStatus(defaultStatus);
    setPriority('Medium');
    setDueDate('2026-12-12');
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (task: TaskItem) => {
    setEditingTask(task);
    setTitle(task.title);
    setProject(task.project);
    setAssignee(task.assignee);
    setStatus(task.status);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { title?: string; project?: string; dueDate?: string } = {};
    if (!title.trim() || title.trim().length < 3) {
      next.title = 'Task title must be at least 3 characters.';
    }
    if (!project.trim()) next.project = 'Project name is required.';
    if (!dueDate) next.dueDate = 'Select a due date.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSaveTask({
      id: editingTask?.id,
      title: title.trim(),
      project: project.trim(),
      assignee: assignee.trim() || 'Marcus Bellamy',
      assigneeAvatar: editingTask?.assigneeAvatar,
      status,
      priority,
      dueDate,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="gsap-panel glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-2xl glass-soft gap-1">
            {(['All', 'High', 'Medium', 'Low'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPriorityFilter(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  priorityFilter === p
                    ? 'coral-gradient text-white'
                    : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
                }`}
              >
                {p === 'All' ? 'All Priorities' : `${p} Priority`}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-[#5c5049] dark:text-[#cbbcb4] px-2">
            {filteredTasks.length} tasks
          </span>
        </div>

        <button
          type="button"
          onClick={() => openCreate('Backlog')}
          className="h-10 px-4 rounded-2xl coral-gradient coral-glow text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add task</span>
        </button>
      </div>

      {/* 4-Column Kanban Sprint Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.status);
          return (
            <section
              key={col.status}
              className="gsap-panel glass-card rounded-3xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between px-1 pb-2 border-b border-white/60 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: col.dotColor }}
                    aria-hidden="true"
                  />
                  <h2 className="font-display text-sm font-bold text-[#1c1512] dark:text-white">
                    {col.status}
                  </h2>
                  <span className="font-mono text-xs text-[#736155] dark:text-[#b8a79e]">
                    {colTasks.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openCreate(col.status)}
                  title={`Add task to ${col.status}`}
                  aria-label={`Add task to ${col.status}`}
                  className="w-7 h-7 rounded-xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#f2521b]"
                >
                  <PlusIcon className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                {colTasks.length === 0 ? (
                  <p className="text-xs text-[#736155] dark:text-[#b8a79e] py-6 text-center">
                    No tasks in {col.status}
                  </p>
                ) : (
                  colTasks.map((task) => (
                    <article
                      key={task.id}
                      className="glass-soft rounded-2xl p-3.5 space-y-2.5 transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            PRIORITY_STYLE[task.priority]
                          }`}
                        >
                          {task.priority}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(task)}
                            aria-label={`Edit ${task.title}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#736155] dark:text-[#cbbcb4] hover:text-[#d8410f] hover:bg-white/60 dark:hover:bg-white/10"
                          >
                            <PencilIcon className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteTask(task)}
                            aria-label={`Delete ${task.title}`}
                            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#736155] dark:text-[#cbbcb4] hover:text-rose-600 hover:bg-rose-500/10"
                          >
                            <TrashIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-sm font-semibold text-[#1c1512] dark:text-white leading-snug">
                          {task.title}
                        </h3>
                        <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] mt-0.5 truncate">
                          {task.project}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/50 dark:border-white/10">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Avatar
                            src={task.assigneeAvatar}
                            alt={task.assignee}
                            initials={task.assigneeInitials}
                            sizeClass="w-6 h-6 text-[10px]"
                          />
                          <span className="font-mono text-[11px] text-[#736155] dark:text-[#b8a79e] truncate">
                            {task.dueDate}
                          </span>
                        </div>

                        <div className="relative inline-flex items-center shrink-0">
                          <select
                            aria-label={`Change status for ${task.title}`}
                            value={task.status}
                            onChange={(e) =>
                              onMoveStatus(task.id, e.target.value as TaskStatus)
                            }
                            className="appearance-none h-7 pl-2.5 pr-6 rounded-lg text-[11px] font-semibold bg-white/80 dark:bg-white/10 border border-white/80 dark:border-white/15 text-[#1c1512] dark:text-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#f2521b]"
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.status} value={c.status} className="text-[#1c1512]">
                                {c.status}
                              </option>
                            ))}
                          </select>
                          <ChevronDownIcon className="pointer-events-none w-3 h-3 text-[#5c5049] dark:text-[#cbbcb4] absolute right-2 top-1/2 -translate-y-1/2" />
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add / Edit Task Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingTask ? 'Edit task' : 'Create task'}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1512]/30 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            ref={modalCardRef}
            className="glass-popover rounded-3xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1c1512]/10 dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
                {editingTask ? `Edit ${editingTask.id}` : 'New sprint task'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-2xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4]"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                  Task title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Implement checkout telemetry"
                  className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
                />
                {errors.title && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                  Project *
                </label>
                <input
                  type="text"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
                />
                {errors.project && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                    {errors.project}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full h-10 px-3 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  >
                    {COLUMNS.map((c) => (
                      <option key={c.status} value={c.status} className="text-[#1c1512]">
                        {c.status}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                    className="w-full h-10 px-3 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  >
                    <option value="High" className="text-[#1c1512]">High</option>
                    <option value="Medium" className="text-[#1c1512]">Medium</option>
                    <option value="Low" className="text-[#1c1512]">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Due date *
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl text-sm font-mono glass-soft text-[#1c1512] dark:text-white"
                  />
                  {errors.dueDate && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                      {errors.dueDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-[#1c1512]/10 dark:border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-10 px-4 rounded-2xl glass-soft text-sm font-semibold text-[#5c5049] dark:text-[#cbbcb4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-2xl coral-gradient coral-glow text-white text-sm font-semibold"
                >
                  {editingTask ? 'Save task' : 'Create task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
