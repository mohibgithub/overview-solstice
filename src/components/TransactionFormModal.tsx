import React, { useEffect, useRef, useState } from 'react';
import { TransactionItem, TransactionStatus } from '../data/flowdeskData';
import { useModalEntrance } from '../hooks/useGsapTransition';
import { CloseIcon } from './Icons';

interface TransactionFormModalProps {
  open: boolean;
  editingTransaction: TransactionItem | null;
  onClose: () => void;
  onSave: (
    data: Omit<TransactionItem, 'id' | 'initials'> & { id?: string }
  ) => void;
}

interface TxnErrors {
  client?: string;
  email?: string;
  projectRef?: string;
  amount?: string;
  date?: string;
}

export const TransactionFormModal: React.FC<TransactionFormModalProps> = ({
  open,
  editingTransaction,
  onClose,
  onSave,
}) => {
  const [client, setClient] = useState('');
  const [email, setEmail] = useState('');
  const [projectRef, setProjectRef] = useState('');
  const [plan, setPlan] = useState<TransactionItem['plan']>('Enterprise');
  const [status, setStatus] = useState<TransactionStatus>('Paid');
  const [amount, setAmount] = useState('4500');
  const [date, setDate] = useState('2026-11-30');
  const [errors, setErrors] = useState<TxnErrors>({});

  const modalRef = useRef<HTMLDivElement>(null);
  useModalEntrance(modalRef, open);

  useEffect(() => {
    if (!open) return;
    if (editingTransaction) {
      setClient(editingTransaction.client);
      setEmail(editingTransaction.email);
      setProjectRef(editingTransaction.projectRef);
      setPlan(editingTransaction.plan);
      setStatus(editingTransaction.status);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
    } else {
      setClient('');
      setEmail('');
      setProjectRef('');
      setPlan('Enterprise');
      setStatus('Processing');
      setAmount('6500');
      setDate('2026-11-30');
    }
    setErrors({});
  }, [open, editingTransaction]);

  if (!open) return null;

  const validate = (): boolean => {
    const next: TxnErrors = {};
    if (!client.trim() || client.trim().length < 2) {
      next.client = 'Client name is required.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid billing email address.';
    }
    if (!projectRef.trim()) {
      next.projectRef = 'Associated project is required.';
    }
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      next.amount = 'Amount must be greater than $0.';
    }
    if (!date) {
      next.date = 'Invoice date is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      id: editingTransaction?.id,
      client: client.trim(),
      email: email.trim(),
      avatarUrl: editingTransaction?.avatarUrl,
      projectRef: projectRef.trim(),
      plan,
      status,
      amount: Number(amount),
      date,
    });
  };

  const inputClass = (err?: string) =>
    `w-full h-10 px-3.5 rounded-2xl text-sm glass-soft ${
      err ? 'ring-2 ring-rose-500' : 'focus:ring-2 focus:ring-[#f2521b]'
    } text-[#1c1512] dark:text-white focus:outline-none`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editingTransaction ? 'Edit invoice' : 'Create invoice'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1512]/30 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        className="glass-popover rounded-3xl p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-[#1c1512]/10 dark:border-white/10">
          <h2 className="font-display text-lg font-bold text-[#1c1512] dark:text-white">
            {editingTransaction ? `Edit ${editingTransaction.id}` : 'New invoice'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice modal"
            className="w-9 h-9 rounded-2xl glass-soft flex items-center justify-center text-[#5c5049] dark:text-[#cbbcb4]"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
              Client name *
            </label>
            <input
              type="text"
              value={client}
              onChange={(e) => setClient(e.target.value)}
              placeholder="e.g. Solaris Pay"
              className={inputClass(errors.client)}
            />
            {errors.client && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                {errors.client}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
              Billing email *
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="billing@company.com"
              className={inputClass(errors.email)}
            />
            {errors.email && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
              Project reference *
            </label>
            <input
              type="text"
              value={projectRef}
              onChange={(e) => setProjectRef(e.target.value)}
              placeholder="e.g. Q4 API Migration"
              className={inputClass(errors.projectRef)}
            />
            {errors.projectRef && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                {errors.projectRef}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
                Plan
              </label>
              <select
                value={plan}
                onChange={(e) =>
                  setPlan(e.target.value as TransactionItem['plan'])
                }
                className={inputClass()}
              >
                <option value="Enterprise" className="text-[#1c1512]">Enterprise</option>
                <option value="Growth" className="text-[#1c1512]">Growth</option>
                <option value="Retainer" className="text-[#1c1512]">Retainer</option>
                <option value="Sprint" className="text-[#1c1512]">Sprint</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
                className={inputClass()}
              >
                <option value="Paid" className="text-[#1c1512]">Paid</option>
                <option value="Processing" className="text-[#1c1512]">Processing</option>
                <option value="Overdue" className="text-[#1c1512]">Overdue</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
                Amount (USD) *
              </label>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`${inputClass(errors.amount)} font-mono`}
              />
              {errors.amount && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#5c5049] dark:text-[#cbbcb4] mb-1.5">
                Date *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={`${inputClass(errors.date)} font-mono`}
              />
              {errors.date && (
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400 mt-1">
                  {errors.date}
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-[#1c1512]/10 dark:border-white/10 flex justify-end gap-2.5">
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
              {editingTransaction ? 'Save invoice' : 'Create invoice'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
