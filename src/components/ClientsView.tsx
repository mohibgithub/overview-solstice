import React, { useMemo, useRef, useState } from 'react';
import { ClientItem, ClientTier } from '../data/flowdeskData';
import { useModalEntrance } from '../hooks/useGsapTransition';
import { Avatar } from './Avatar';
import { CloseIcon, PencilIcon, PlusIcon, TrashIcon } from './Icons';

interface ClientsViewProps {
  clients: ClientItem[];
  searchQuery: string;
  onSaveClient: (data: Omit<ClientItem, 'id' | 'initials'> & { id?: string }) => void;
  onDeleteClient: (client: ClientItem) => void;
}

const STATUS_BADGE: Record<ClientItem['status'], string> = {
  Active: 'bg-emerald-500/14 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  Onboarding: 'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Paused: 'bg-rose-500/14 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
};

export const ClientsView: React.FC<ClientsViewProps> = ({
  clients,
  searchQuery,
  onSaveClient,
  onDeleteClient,
}) => {
  const [tierFilter, setTierFilter] = useState<ClientTier | 'All'>('All');
  const [sortBy, setSortBy] = useState<'company' | 'arr'>('arr');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientItem | null>(null);

  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [industry, setIndustry] = useState('SaaS Infrastructure');
  const [tier, setTier] = useState<ClientTier>('Enterprise');
  const [status, setStatus] = useState<ClientItem['status']>('Active');
  const [annualValue, setAnnualValue] = useState('48000');
  const [activeProjects, setActiveProjects] = useState('1');
  const [errors, setErrors] = useState<{ company?: string; email?: string; annualValue?: string }>({});

  const modalRef = useRef<HTMLDivElement>(null);
  useModalEntrance(modalRef, modalOpen);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients
      .filter((c) => {
        if (tierFilter !== 'All' && c.tier !== tierFilter) return false;
        if (!q) return true;
        return (
          c.company.toLowerCase().includes(q) ||
          c.contactName.toLowerCase().includes(q) ||
          c.industry.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        sortBy === 'arr'
          ? b.annualValue - a.annualValue
          : a.company.localeCompare(b.company)
      );
  }, [clients, searchQuery, tierFilter, sortBy]);

  const totalArr = clients.reduce((sum, c) => sum + c.annualValue, 0);

  const openNew = () => {
    setEditingClient(null);
    setCompany('');
    setContactName('');
    setEmail('');
    setIndustry('SaaS Infrastructure');
    setTier('Growth');
    setStatus('Active');
    setAnnualValue('42000');
    setActiveProjects('1');
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (c: ClientItem) => {
    setEditingClient(c);
    setCompany(c.company);
    setContactName(c.contactName);
    setEmail(c.email);
    setIndustry(c.industry);
    setTier(c.tier);
    setStatus(c.status);
    setAnnualValue(String(c.annualValue));
    setActiveProjects(String(c.activeProjects));
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: { company?: string; email?: string; annualValue?: string } = {};
    if (!company.trim() || company.trim().length < 2) {
      next.company = 'Company name is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Valid email address is required.';
    }
    if (!Number.isFinite(Number(annualValue)) || Number(annualValue) <= 0) {
      next.annualValue = 'Enter a valid annual value > $0.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSaveClient({
      id: editingClient?.id,
      company: company.trim(),
      contactName: contactName.trim() || 'Primary Contact',
      email: email.trim(),
      avatarUrl: editingClient?.avatarUrl,
      industry: industry.trim() || 'Technology',
      tier,
      status,
      annualValue: Math.round(Number(annualValue)),
      activeProjects: Math.max(0, Math.round(Number(activeProjects) || 0)),
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar & Portfolio Total */}
      <div className="gsap-panel glass-card rounded-3xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center p-1 rounded-2xl glass-soft gap-1">
            {(['All', 'Enterprise', 'Growth', 'Retainer'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTierFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  tierFilter === t
                    ? 'coral-gradient text-white'
                    : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            aria-label="Sort clients"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'company' | 'arr')}
            className="h-9 px-3 rounded-xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white"
          >
            <option value="arr" className="text-[#1c1512]">Highest ARR</option>
            <option value="company" className="text-[#1c1512]">Company A–Z</option>
          </select>

          <span className="font-mono text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] px-2">
            Total ARR: ${totalArr.toLocaleString('en-US')}
          </span>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="h-10 px-4 rounded-2xl coral-gradient coral-glow text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add client</span>
        </button>
      </div>

      {/* Clients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="gsap-panel glass-card rounded-3xl p-10 text-center md:col-span-2 xl:col-span-3">
            <p className="text-sm font-semibold text-[#1c1512] dark:text-white">
              No clients match your search or tier filter.
            </p>
          </div>
        ) : (
          filtered.map((client) => (
            <article
              key={client.id}
              className="gsap-panel glass-card rounded-3xl p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={client.avatarUrl}
                    alt={client.contactName}
                    initials={client.initials}
                    sizeClass="w-11 h-11 text-xs"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-base text-[#1c1512] dark:text-white truncate">
                      {client.company}
                    </h3>
                    <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] truncate">
                      {client.industry}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shrink-0 ${
                    STATUS_BADGE[client.status]
                  }`}
                >
                  {client.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl glass-soft text-xs">
                <div>
                  <span className="text-[#736155] dark:text-[#b8a79e] block">Annual value</span>
                  <span className="font-mono text-sm font-bold text-[#1c1512] dark:text-white">
                    ${client.annualValue.toLocaleString('en-US')}
                  </span>
                </div>
                <div>
                  <span className="text-[#736155] dark:text-[#b8a79e] block">Tier &amp; projects</span>
                  <span className="font-semibold text-[#1c1512] dark:text-white">
                    {client.tier} · <span className="font-mono">{client.activeProjects}</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-white/60 dark:border-white/10 text-xs">
                <div className="min-w-0">
                  <p className="font-medium text-[#1c1512] dark:text-white truncate">
                    {client.contactName}
                  </p>
                  <p className="text-[#5c5049] dark:text-[#cbbcb4] truncate">{client.email}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEdit(client)}
                    aria-label={`Edit ${client.company}`}
                    className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#d8410f]"
                  >
                    <PencilIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteClient(client)}
                    aria-label={`Delete ${client.company}`}
                    className="w-8 h-8 rounded-xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-rose-600"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Add / Edit Client Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingClient ? 'Edit client' : 'Add client'}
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
                {editingClient ? `Edit ${editingClient.company}` : 'New client account'}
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
                  Company name *
                </label>
                <input
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                />
                {errors.company && (
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                    {errors.company}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Contact person
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Industry
                  </label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-2xl text-sm glass-soft text-[#1c1512] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                  Email *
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Tier
                  </label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as ClientTier)}
                    className="w-full h-10 px-2.5 rounded-2xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white"
                  >
                    <option value="Enterprise" className="text-[#1c1512]">Enterprise</option>
                    <option value="Growth" className="text-[#1c1512]">Growth</option>
                    <option value="Retainer" className="text-[#1c1512]">Retainer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ClientItem['status'])}
                    className="w-full h-10 px-2.5 rounded-2xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white"
                  >
                    <option value="Active" className="text-[#1c1512]">Active</option>
                    <option value="Onboarding" className="text-[#1c1512]">Onboarding</option>
                    <option value="Paused" className="text-[#1c1512]">Paused</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1">
                    ARR ($) *
                  </label>
                  <input
                    type="number"
                    value={annualValue}
                    onChange={(e) => setAnnualValue(e.target.value)}
                    className="w-full h-10 px-3 rounded-2xl text-sm font-mono glass-soft text-[#1c1512] dark:text-white"
                  />
                </div>
              </div>
              {errors.annualValue && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
                  {errors.annualValue}
                </p>
              )}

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
                  {editingClient ? 'Save client' : 'Add client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
