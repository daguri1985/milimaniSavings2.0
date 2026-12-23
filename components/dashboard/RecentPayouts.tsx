import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, HandCoins } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export interface PayoutLog {
  id: string;
  memberName: string;
  amount: number;
  mpesaCode: string;
  receivedAt: string;
}

export default function RecentPayouts({ payouts }: { payouts: PayoutLog[] }) {
  return (
    <div className="bg-white rounded-xl border border-red-200 shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <HandCoins className="h-5 w-5 text-red-600" />
          Recent Payouts
        </h3>
        <Link
          href="/dashboard/payouts"
          className="text-sm font-semibold text-red-600 hover:text-red-700"
        >
          View All
        </Link>
      </div>

      {payouts.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-6">
          No payouts recorded yet.
        </p>
      ) : (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border border-red-100 bg-red-50/40 p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-red-600">
                  <ArrowUpRight className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{p.memberName}</p>
                  <p className="text-[11px] text-slate-500">
                    {p.mpesaCode} •{' '}
                    {new Date(p.receivedAt).toLocaleDateString('en-KE', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-sm font-extrabold text-red-600">
                  -{formatCurrency(p.amount)}
                </p>
                <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-red-500">
                  <CheckCircle2 className="h-3 w-3" />
                  Paid out
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}