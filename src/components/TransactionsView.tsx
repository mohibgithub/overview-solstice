import React, { useEffect, useMemo, useState } from 'react';
import { TransactionItem, TransactionStatus } from '../data/flowdeskData';
import { Avatar } from './Avatar';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  PencilIcon,
  PlusIcon,
  SortIcon,
  TrashIcon,
} from './Icons';

interface TransactionsViewProps {
  transactions: TransactionItem[];
  searchQuery: string;
  onAddTransaction: () => void;
  onEditTransaction: (txn: TransactionItem) => void;
  onDeleteTransaction: (txn: TransactionItem) => void;
  onExportCsv: () => void;
}

type TxnSortKey = 'client' | 'plan' | 'date' | 'status' | 'amount';

const STATUS_BADGE: Record<TransactionStatus, string> = {
  Paid: 'bg-emerald-500/14 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  Processing:
    'bg-amber-500/15 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Overdue: 'bg-rose-500/14 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
};

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  searchQuery,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onExportCsv,
}) => {
  const [statusFilter, setStatusFilter] = useState<TransactionStatus | 'All'>('All');
  const [planFilter, setPlanFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<TxnSortKey>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    setPage(1);
  }, [searchQuery, statusFilter, planFilter]);

  const handleSort = (key: TxnSortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = transactions.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (planFilter !== 'All' && t.plan !== planFilter) return false;
      if (!q) return true;
      return (
        t.client.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.projectRef.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'client':
          cmp = a.client.localeCompare(b.client);
          break;
        case 'plan':
          cmp = a.plan.localeCompare(b.plan);
          break;
        case 'date':
          cmp = a.date.localeCompare(b.date);
          break;
        case 'status':
          cmp = a.status.localeCompare(b.status);
          break;
        case 'amount':
          cmp = a.amount - b.amount;
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [transactions, searchQuery, statusFilter, planFilter, sortKey, sortDir]);

  const totalItems = filteredAndSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const rows = filteredAndSorted.slice(startIdx, startIdx + pageSize);

  return (
    <section className="gsap-panel glass-card rounded-3xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-[#1c1512] dark:text-white">
            Client invoices &amp; billing
          </h2>
          <p className="text-xs sm:text-[13px] text-[#5c5049] dark:text-[#cbbcb4] mt-0.5">
            Manage billing records, settlement status, and CSV exports
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCsv}
            className="h-9 px-3.5 rounded-2xl glass-soft text-xs font-semibold text-[#1c1512] dark:text-white inline-flex items-center gap-1.5"
          >
            <DownloadIcon className="w-3.5 h-3.5 text-[#f2521b]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onAddTransaction}
            className="h-9 px-3.5 rounded-2xl coral-gradient coral-glow text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Add invoice</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/65 dark:border-white/10">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-2xl glass-soft">
          {(['All', 'Paid', 'Processing', 'Overdue'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'coral-gradient text-white'
                  : 'text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#1c1512] dark:hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by billing plan"
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="h-9 px-3 rounded-xl text-xs font-semibold glass-soft text-[#1c1512] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#f2521b]"
        >
          <option value="All" className="text-[#1c1512]">All Plans</option>
          <option value="Enterprise" className="text-[#1c1512]">Enterprise</option>
          <option value="Growth" className="text-[#1c1512]">Growth</option>
          <option value="Retainer" className="text-[#1c1512]">Retainer</option>
          <option value="Sprint" className="text-[#1c1512]">Sprint</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto -mx-2 px-2 mt-2">
        <table className="w-full min-w-[680px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/70 dark:border-white/10">
              {(
                [
                  { key: 'client', label: 'Client', align: 'left' },
                  { key: 'plan', label: 'Plan & Project', align: 'left' },
                  { key: 'date', label: 'Date', align: 'left' },
                  { key: 'status', label: 'Status', align: 'left' },
                  { key: 'amount', label: 'Amount', align: 'right' },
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
                    className="inline-flex items-center hover:text-[#1c1512] dark:hover:text-white"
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
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-sm text-[#5c5049] dark:text-[#cbbcb4]">
                  No invoices match your search or filter criteria.
                </td>
              </tr>
            ) : (
              rows.map((txn) => (
                <tr
                  key={txn.id}
                  className="hover:bg-white/45 dark:hover:bg-white/[0.06] transition-colors"
                >
                  <td className="py-3 px-2 pr-4">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={txn.avatarUrl}
                        alt={txn.client}
                        initials={txn.initials}
                        sizeClass="w-9 h-9 text-xs"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1c1512] dark:text-white truncate">
                          {txn.client}
                        </p>
                        <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] truncate">
                          {txn.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3 px-2 pr-4">
                    <p className="text-sm font-medium text-[#1c1512] dark:text-white">
                      {txn.plan}
                    </p>
                    <p className="text-xs text-[#5c5049] dark:text-[#cbbcb4] truncate max-w-[200px]">
                      {txn.id} · {txn.projectRef}
                    </p>
                  </td>

                  <td className="py-3 px-2 font-mono text-xs text-[#5c5049] dark:text-[#cbbcb4] whitespace-nowrap">
                    {txn.date}
                  </td>

                  <td className="py-3 px-2 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        STATUS_BADGE[txn.status]
                      }`}
                    >
                      {txn.status}
                    </span>
                  </td>

                  <td className="py-3 px-2 text-right font-mono text-sm font-bold text-[#1c1512] dark:text-white whitespace-nowrap">
                    ${txn.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>

                  <td className="py-3 px-2 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditTransaction(txn)}
                        aria-label={`Edit invoice ${txn.id}`}
                        className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-[#d8410f] dark:hover:text-[#ff9c78] hover:bg-white/65 dark:hover:bg-white/10"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(txn)}
                        aria-label={`Delete invoice ${txn.id}`}
                        className="w-8 h-8 rounded-xl inline-flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4] hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-500/12"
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
            ? 'Showing 0 invoices'
            : `Showing ${startIdx + 1}–${Math.min(startIdx + pageSize, totalItems)} of ${totalItems} invoices`}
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
              className={`w-8 h-8 rounded-xl font-mono text-xs font-semibold ${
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
