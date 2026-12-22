'use client';

import { useState, useTransition } from 'react';
import { HandCoins, X } from 'lucide-react';
import { recordPayout } from '@/app/actions/payouts';

interface MemberOption {
  id: string;
  full_name?: string | null;
}

export default function RecordPayoutButton({ members }: { members: MemberOption[] }) {
  const today = new Date().toISOString().slice(0, 10);

  const [open, setOpen] = useState(false);
  const [memberId, setMemberId] = useState('');
  const [amount, setAmount] = useState('');
  const [mpesaCode, setMpesaCode] = useState('');
  const [paidOn, setPaidOn] = useState(today);
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const reset = () => {
    setMemberId('');
    setAmount('');
    setMpesaCode('');
    setPaidOn(today);
    setError('');
  };

  const handlePaid = () => {
    setError('');
    startTransition(async () => {
      const result = await recordPayout({
        memberId,
        amount: Number(amount),
        mpesaCode,
        paidOn,
      });
      if (!result.ok) {
        setError(result.error ?? 'Something went wrong');
        return;
      }
      reset();
      setOpen(false);
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg shadow-sm cursor-pointer"
      >
        <HandCoins className="h-4 w-4" />
        Record Payout
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">Record Payout</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <label className="block">
                <span className="text-xs text-slate-500">Member</span>
                <select
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2"
                >
                  <option value="">Select member...</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name ?? m.id}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-xs text-slate-500">Amount paid (KES)</span>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2"
                />
              </label>

              <label className="block">
                <span className="text-xs text-slate-500">M-Pesa code</span>
                <input
                  type="text"
                  maxLength={10}
                  value={mpesaCode}
                  onChange={(e) => setMpesaCode(e.target.value.toUpperCase())}
                  placeholder="e.g. ULMPS67QJ6"
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 font-mono"
                />
              </label>

              <label className="block">
                <span className="text-xs text-slate-500">Date paid out</span>
                <input
                  type="date"
                  max={today}
                  value={paidOn}
                  onChange={(e) => setPaidOn(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2"
                />
              </label>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="button"
              onClick={handlePaid}
              disabled={isPending}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold rounded-lg cursor-pointer"
            >
              {isPending ? 'Saving...' : 'Paid'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}