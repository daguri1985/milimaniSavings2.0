'use client';

export interface MonthData {
  month: string;
  target: number;      // monthly goal, e.g. 10000 (25 members x KSh 400)
  collected: number;   // amount paid in that month only (NOT cumulative)
  allocated?: number;  // optional: amount counted toward this month's goal
  status?: 'Completed' | 'In Progress' | 'Pending';
}

interface SavingsChartProps {
  data?: MonthData[];
  totalCollected?: number; // optional: overall contributions from the database
}

// Fixed locale so the server and the browser always print the same text
const fmt = (n: number) => Math.round(n || 0).toLocaleString('en-US');

export default function SavingsChart({
  data = [],
  totalCollected: totalFromDb,
}: SavingsChartProps) {
  const totalTarget = data.reduce((sum, d) => sum + (d.target || 0), 0);

  // Use the database total if provided, otherwise add up the monthly rows
  const totalCollected =
    typeof totalFromDb === 'number'
      ? totalFromDb
      : data.reduce((sum, d) => sum + (d.collected || 0), 0);

  // Only show the per-month "Paid in..." line if real monthly figures were supplied
  const hasMonthlyBreakdown = data.some((d) => (d.collected || 0) > 0);

  // If every month carries its own counted amount, use it as is.
  // Otherwise fall back to pooling the total and filling months in order.
  const useProvidedAllocation =
    data.length > 0 && data.every((d) => typeof d.allocated === 'number');

  let pool = totalCollected;
  const processedData = data.map((item) => {
    let allocated: number;
    if (useProvidedAllocation) {
      allocated = Math.max(0, Math.min(item.allocated as number, item.target));
    } else {
      allocated = Math.max(0, Math.min(pool, item.target));
      pool -= allocated;
    }

    // Round down so a month only shows 100% when it is really complete
    const percentage =
      item.target > 0 ? Math.min(100, Math.floor((allocated / item.target) * 100)) : 0;
    const barWidthPercentage =
      item.target > 0 ? Math.min(100, (allocated / item.target) * 100) : 0;

    // Money paid in this month above the month's goal
    const extra = Math.max(0, (item.collected || 0) - item.target);

    return { ...item, allocated, percentage, barWidthPercentage, extra };
  });

  // Money that fits inside each month's goal
  const countedTowardTarget = useProvidedAllocation
    ? processedData.reduce((sum, d) => sum + d.allocated, 0)
    : Math.min(totalCollected, totalTarget);

  // Money paid above a month's goal
  const paidAhead = Math.max(0, totalCollected - countedTowardTarget);

  const savedPct =
    totalTarget > 0 ? Math.floor((totalCollected / totalTarget) * 100) : 0;

  const monthsComplete = processedData.filter((d) => d.percentage >= 100).length;

  const firstMonth = data[0]?.month?.slice(0, 3) ?? '';
  const lastMonth = data[data.length - 1]?.month?.slice(0, 3) ?? '';
  const rangeLabel = firstMonth && lastMonth ? `${firstMonth} – ${lastMonth}` : '';

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Savings Progress
          </h2>
          <p className="text-xs text-slate-500">
            {useProvidedAllocation
              ? 'What was paid in each month, compared with the monthly goal'
              : 'Savings filled in month by month'}
            {rangeLabel ? ` (${rangeLabel})` : ''}
          </p>
        </div>
        {rangeLabel && (
          <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-md">
            {rangeLabel} goal
          </span>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2 text-center">
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-[10px] text-slate-500">Savings goal</p>
          <p className="text-sm font-bold text-slate-900">
            KSh {fmt(totalTarget)}
          </p>
          <p className="text-[10px] text-slate-500">for all months</p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-[10px] text-slate-500">Total saved</p>
          <p className="text-sm font-bold text-slate-900">
            KSh {fmt(totalCollected)}
          </p>
          <p className="text-[10px] text-slate-500">
            {savedPct}% of the goal
          </p>
        </div>
        <div className="bg-slate-50 rounded-lg p-2.5">
          <p className="text-[10px] text-slate-500">Months completed</p>
          <p className="text-sm font-bold text-slate-900">
            {monthsComplete} of {data.length}
          </p>
          <p className="text-[10px] text-slate-500">monthly goal reached</p>
        </div>
        <div className="bg-emerald-50 rounded-lg p-2.5">
          <p className="text-[10px] text-emerald-700">Paid ahead</p>
          <p className="text-sm font-bold text-emerald-700">
            KSh {fmt(paidAhead)}
          </p>
          <p className="text-[10px] text-emerald-700">more than a month&apos;s goal</p>
        </div>
      </div>
      <p className="text-[10px] text-slate-400 text-center mb-6">
        Money paid above a month&apos;s goal is shown as &quot;Paid ahead&quot;. It does not fill other months.
      </p>

      <div className="space-y-5">
        {processedData.length === 0 ? (
          <p className="text-xs text-slate-500 italic text-center py-4">
            No savings recorded yet.
          </p>
        ) : (
          processedData.map((item) => {
            const barColor =
              item.percentage >= 100
                ? 'bg-emerald-500'
                : item.percentage > 0
                ? 'bg-amber-500'
                : 'bg-slate-300';

            const textColor =
              item.percentage >= 100
                ? 'text-emerald-600'
                : item.percentage > 0
                ? 'text-amber-600'
                : 'text-slate-400';

            return (
              <div key={item.month} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs font-medium">
                  <span className="text-slate-900 font-bold flex items-center gap-1.5">
                    {item.month}
                    {item.percentage === 0 && (
                      <span className="text-[10px] font-normal px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded">
                        No payments yet
                      </span>
                    )}
                    {item.percentage >= 100 && (
                      <span className="text-[10px] font-normal px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded">
                        Goal reached
                      </span>
                    )}
                  </span>
                  <span className="text-slate-600">
                    KSh {fmt(item.allocated)} of KSh {fmt(item.target)}
                    <span className={`font-bold ml-1 ${textColor}`}>
                      ({item.percentage}%)
                    </span>
                  </span>
                </div>

                <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${barColor}`}
                    style={{ width: `${item.barWidthPercentage}%` }}
                  />
                </div>

                {hasMonthlyBreakdown && (
                  <p className="text-[10px] text-slate-400">
                    Paid in {item.month}: KSh {fmt(item.collected)}
                    {item.extra > 0 ? ` (KSh ${fmt(item.extra)} more than the goal)` : ''}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}