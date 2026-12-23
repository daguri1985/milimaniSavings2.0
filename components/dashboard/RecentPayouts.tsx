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
          <HandCoins className="h-5 w-5 text-[#E2725B]" />
          Recent Payouts
        </h3>
        <Link
          href="/dashboard/payouts"
          className="text-sm font-semibold text-[#E2725B] hover:text-[#588157]"
        >
          View All
        </Link>
      </div>

      {payouts.length === 0 ? (
        <p className="text-sm text-[#588157] text-center py-6">
          No payouts recorded yet.
        </p>
      ) : (
        <div className="space-y-3">
          {payouts.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border border-[#588157] bg-[#E2725B]-50/40 p-3"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-100 text-[#E2725B]">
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
                <p className="text-sm font-extrabold text-[#E2725B]">
                  -{formatCurrency(p.amount)}
                </p>
                <p className="flex items-center justify-end gap-1 text-[11px] font-medium text-[#E2725B]">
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