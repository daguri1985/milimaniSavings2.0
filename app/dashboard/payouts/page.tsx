export const dynamic = 'force-dynamic';
export const revalidate = 0;

import Link from 'next/link';
import { ArrowLeft, HandCoins } from 'lucide-react';
import { getAllPayouts } from '@/app/actions/payouts';
import { formatCurrency } from '@/lib/utils';

export default async function PayoutsPage() {
  const payouts = await getAllPayouts();
  const totalPaidOut = payouts.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to dashboard
        </Link>
        <h1 className="mt-2 flex items-center gap-2 text-xl font-bold text-slate-900">
          <HandCoins className="h-5 w-5 text-red-600" />
          Payments Done
        </h1>
        <p className="text-xs text-slate-500">
          Every payout made to members, newest first.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-red-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">Total Paid Out</p>
          <p className="text-lg font-extrabold text-red-600">
            {formatCurrency(totalPaidOut)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-medium text-slate-500">Number of Payouts</p>
          <p className="text-lg font-bold text-slate-900">{payouts.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 font-semibold text-slate-600">
                <th className="p-3">Member</th>
                <th className="p-3">M-Pesa Code</th>
                <th className="p-3">Date Paid</th>
                <th className="p-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No payouts recorded yet.
                  </td>
                </tr>
              ) : (
                payouts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-semibold text-slate-900">{p.memberName}</td>
                    <td className="p-3 font-mono text-slate-600">{p.mpesaCode}</td>
                    <td className="p-3 text-slate-500">
                      {new Date(p.receivedAt).toLocaleDateString('en-KE', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="p-3 text-right font-extrabold text-red-600">
                      {formatCurrency(p.amount)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}