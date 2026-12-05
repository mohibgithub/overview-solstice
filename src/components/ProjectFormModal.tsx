import React, { useEffect, useRef, useState } from 'react';
import {
  ProjectItem,
  ProjectPriority,
  ProjectStatus,
} from '../data/flowdeskData';
import { useModalEntrance } from '../hooks/useGsapTransition';
import { CloseIcon } from './Icons';

interface ProjectFormModalProps {
  open: boolean;
  editingProject: ProjectItem | null;
  onClose: () => void;
  onSave: (data: Omit<ProjectItem, 'id' | 'ownerInitials'> & { id?: string }) => void;
}

interface FormErrors {
  name?: string;
  client?: string;
  owner?: string;
  budget?: string;
  progress?: string;
  dueDate?: string;
}

export const ProjectFormModal: React.FC<ProjectFormModalProps> = ({
  open,
  editingProject,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [owner, setOwner] = useState('Marcus Bellamy');
  const [category, setCategory] = useState<ProjectItem['category']>('Product');
  const [status, setStatus] = useState<ProjectStatus>('Active');
  const [priority, setPriority] = useState<ProjectPriority>('High');
  const [budget, setBudget] = useState('15000');
  const [progress, setProgress] = useState('25');
  const [dueDate, setDueDate] = useState('2026-12-20');
  const [errors, setErrors] = useState<FormErrors>({});

  const modalRef = useRef<HTMLDivElement>(null);
  useModalEntrance(modalRef, open);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setName(editingProject.name);
      setClient(editingProject.client);
      setOwner(editingProject.owner);
      setCategory(editingProject.category);
      setStatus(editingProject.status);
      setPriority(editingProject.priority);
      setBudget(String(editingProject.budget));
      setProgress(String(editingProject.progress));
      setDueDate(editingProject.dueDate);
    } else {
      setName('');
      setClient('');
      setOwner('Marcus Bellamy');
      setCategory('Product');
      setStatus('Active');
      setPriority('High');
      setBudget('18000');
      setProgress('15');
      setDueDate('2026-12-22');
    }
    setErrors({});
  }, [open, editingProject]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!name.trim() || name.trim().length < 3) {
      next.name = 'Project name must be at least 3 characters.';
    }
    if (!client.trim() || client.trim().length < 2) {
      next.client = 'Client name is required.';
    }
    if (!owner.trim()) {
      next.owner = 'Project lead is required.';
    }
    const parsedBudget = Number(budget);
    if (!Number.isFinite(parsedBudget) || parsedBudget <= 0) {
      next.budget = 'Enter a valid budget greater than $0.';
    }
    const parsedProgress = Number(progress);
    if (
      !Number.isFinite(parsedProgress) ||
      parsedProgress < 0 ||
      parsedProgress > 100
    ) {
      next.progress = 'Progress must be between 0 and 100%.';
    }
    if (!dueDate) {
      next.dueDate = 'Please select a valid due date.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const finalProgress = status === 'Completed' ? 100 : Math.round(Number(progress));
    onSave({
      id: editingProject?.id,
      name: name.trim(),
      client: client.trim(),
      owner: owner.trim(),
      ownerAvatar: editingProject?.ownerAvatar,
      category,
      status,
      priority,
      budget: Math.round(Number(budget)),
      progress: finalProgress,
      dueDate,
    });
  };

  const inputClass = (hasErr?: string) =>
    `w-full h-10 px-3.5 rounded-2xl text-sm glass-soft ${
      hasErr
        ? 'ring-2 ring-rose-500 focus:ring-rose-500'
        : 'focus:ring-2 focus:ring-[#f2521b]'
    } text-[#1c1512] dark:text-white focus:outline-none`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingProject ? 'Edit project' : 'Create new project'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1512]/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="glass-popover rounded-3xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#1c1512]/10 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
              {editingProject ? `Edit ${editingProject.id}` : 'New project'}
            </h2>
            <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
              All fields are validated before updating your live pipeline.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-2xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4]"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="prj-name"
              className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
            >
              Project name *
            </label>
            <input
              id="prj-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Global Checkout Upgrade"
              className={inputClass(errors.name)}
            />
            {errors.name && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                {errors.name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prj-client"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Client name *
              </label>
              <input
                id="prj-client"
                type="text"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="e.g. Northstar Commerce"
                className={inputClass(errors.client)}
              />
              {errors.client && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.client}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prj-owner"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Project lead *
              </label>
              <input
                id="prj-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                className={inputClass(errors.owner)}
              />
              {errors.owner && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.owner}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="prj-category"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Category
              </label>
              <select
                id="prj-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as ProjectItem['category'])
                }
                className={inputClass()}
              >
                <option value="Product" className="text-[#1c1512]">Product</option>
                <option value="Engineering" className="text-[#1c1512]">Engineering</option>
                <option value="Design" className="text-[#1c1512]">Design</option>
                <option value="Operations" className="text-[#1c1512]">Operations</option>
                <option value="Marketing" className="text-[#1c1512]">Marketing</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prj-status"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Status
              </label>
              <select
                id="prj-status"
                value={status}
                onChange={(e) => {
                  const val = e.target.value as ProjectStatus;
                  setStatus(val);
                  if (val === 'Completed') setProgress('100');
                }}
                className={inputClass()}
              >
                <option value="Active" className="text-[#1c1512]">Active</option>
                <option value="In Review" className="text-[#1c1512]">In Review</option>
                <option value="Completed" className="text-[#1c1512]">Completed</option>
                <option value="On Hold" className="text-[#1c1512]">On Hold</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="prj-priority"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Priority
              </label>
              <select
                id="prj-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                className={inputClass()}
              >
                <option value="High" className="text-[#1c1512]">High</option>
                <option value="Medium" className="text-[#1c1512]">Medium</option>
                <option value="Low" className="text-[#1c1512]">Low</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="prj-budget"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Budget (USD) *
              </label>
              <input
                id="prj-budget"
                type="number"
                min="1"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className={`${inputClass(errors.budget)} font-mono`}
              />
              {errors.budget && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.budget}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prj-progress"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Progress (%) *
              </label>
              <input
                id="prj-progress"
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(e.target.value)}
                className={`${inputClass(errors.progress)} font-mono`}
              />
              {errors.progress && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.progress}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="prj-due"
                className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5"
              >
                Due date *
              </label>
              <input
                id="prj-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`${inputClass(errors.dueDate)} font-mono`}
              />
              {errors.dueDate && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#1c1512]/10 dark:border-white/10 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-2xl glass-soft text-sm font-semibold text-[#5c5049] dark:text-[#cbbcb4]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-2xl coral-gradient coral-glow text-white text-sm font-semibold"
            >
              {editingProject ? 'Save changes' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
