import React, { useMemo, useRef, useState } from 'react';
import { AvailabilityStatus, TeamMemberItem } from '../data/flowdeskData';
import { useModalEntrance } from '../hooks/useGsapTransition';
import { Avatar } from './Avatar';
import { ChevronDownIcon, CloseIcon, PlusIcon, TrashIcon } from './Icons';

interface TeamViewProps {
  team: TeamMemberItem[];
  searchQuery: string;
  onAddMember: (data: Omit<TeamMemberItem, 'id' | 'initials'>) => void;
  onChangeAvailability: (memberId: string, nextStatus: AvailabilityStatus) => void;
  onDeleteMember: (member: TeamMemberItem) => void;
}

const AVAIL_BADGE: Record<AvailabilityStatus, string> = {
  Available: 'bg-emerald-500/14 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  'In Focus': 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Away: 'bg-rose-500/14 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
};

export const TeamView: React.FC<TeamViewProps> = ({
  team,
  searchQuery,
  onAddMember,
  onChangeAvailability,
  onDeleteMember,
}) => {
  const [deptFilter, setDeptFilter] = useState<TeamMemberItem['department'] | 'All'>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [department, setDepartment] = useState<TeamMemberItem['department']>('Product');
  const [email, setEmail] = useState('');
  const [capacity, setCapacity] = useState('70');
  const [errors, setErrors] = useState<{ name?: string; role?: string; email?: string }>({});

  const modalRef = useRef<HTMLDivElement>(null);
  useModalEntrance(modalRef, modalOpen);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return team.filter((m) => {
      if (deptFilter !== 'All' && m.department !== deptFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q)
      );
    });
  }, [team, searchQuery, deptFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { name?: string; role?: string; email?: string } = {};
    if (!name.trim() || name.trim().length < 2) next.name = 'Full name is required.';
    if (!role.trim()) next.role = 'Role title is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Valid email required.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onAddMember({
      name: name.trim(),
      role: role.trim(),
      department,
      email: email.trim(),
      capacity: Math.min(100, Math.max(0, Number(capacity) || 60)),
      assignedTasks: 3,
      availability: 'Available',
    });
    setModalOpen(false);
    setName('');
    setRole('');
    setEmail('');
  };

  return (
    <div className="space-y-5">
      <div className="gsap-panel glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 rounded-2xl glass-soft gap-1">
            {(['All', 'Product', 'Engineering', 'Design', 'Operations'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDeptFilter(d)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  deptFilter === d
                    ? 'coral-gradient text-white'
                    : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs text-[#5c5049] dark:text-[#cbbcb4]">
            {filtered.length} members
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setErrors({});
            setModalOpen(true);
          }}
          className="h-10 px-4 rounded-2xl coral-gradient coral-glow text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Invite member</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((member) => (
          <article
            key={member.id}
            className="gsap-panel glass-card rounded-3xl p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar
                  src={member.avatarUrl}
                  alt={member.name}
                  initials={member.initials}
                  sizeClass="w-12 h-12 text-sm"
                />
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base text-[#1c1512] dark:text-white truncate">
                    {member.name}
                  </h3>
                  <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] truncate">
                    {member.role}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0 ${
                  AVAIL_BADGE[member.availability]
                }`}
              >
                {member.availability}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#5c5049] dark:text-[#cbbcb4]">
                  {member.department} · <span className="font-mono">{member.assignedTasks} tasks</span>
                </span>
                <span className="font-mono font-bold text-[#1c1512] dark:text-white">
                  {member.capacity}% load
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/60 dark:bg-white/10 overflow-hidden p-[1px]">
                <div
                  className="h-full rounded-full coral-gradient transition-all duration-300"
                  style={{ width: `${member.capacity}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/60 dark:border-white/10">
              <div className="relative inline-flex items-center shrink-0">
                <select
                  aria-label={`Availability for ${member.name}`}
                  value={member.availability}
                  onChange={(e) =>
                    onChangeAvailability(member.id, e.target.value as AvailabilityStatus)
                  }
                  className="appearance-none h-8 pl-2.5 pr-7 rounded-xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#f2521b]"
                >
                  <option value="Available" className="text-[#1c1512]">Available</option>
                  <option value="In Focus" className="text-[#1c1512]">In Focus</option>
                  <option value="Away" className="text-[#1c1512]">Away</option>
                </select>
                <ChevronDownIcon className="pointer-events-none w-3.5 h-3.5 text-[#5c5049] dark:text-[#cbbcb4] absolute right-2 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="button"
                onClick={() => onDeleteMember(member)}
                aria-label={`Remove ${member.name}`}
                className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-rose-600"
              >
                <TrashIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Invite team member"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1512]/30 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <div
            ref={modalRef}
            className="glass-popover rounded-3xl p-6 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1c1512]/10 dark:border-white/10">
              <h2 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
                Invite team member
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

            <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                  Full name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                />
                {errors.name && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                    {errors.name}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Role *
                  </label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Product Designer"
                    className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  />
                  {errors.role && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                      {errors.role}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) =>
                      setDepartment(e.target.value as TeamMemberItem['department'])
                    }
                    className="w-full h-10 px-3 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  >
                    <option value="Product" className="text-[#1c1512]">Product</option>
                    <option value="Engineering" className="text-[#1c1512]">Engineering</option>
                    <option value="Design" className="text-[#1c1512]">Design</option>
                    <option value="Operations" className="text-[#1c1512]">Operations</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Work email *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  />
                  {errors.email && (
                    <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Load %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl text-sm font-mono glass-soft text-[#1c1512] dark:text-white"
                  />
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
                  Send invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
