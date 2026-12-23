'use client';

import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { PartyPopper, X } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface PayoutCongratsBannerProps {
  payoutId: string;
  amount: number;
  receivedAt: string;
}

export default function PayoutCongratsBanner({
  payoutId,
  amount,
  receivedAt,
}: PayoutCongratsBannerProps) {
  const storageKey = `payout-banner-dismissed-${payoutId}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Don't show again if this payout's banner was already dismissed
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      // storage unavailable: just show the banner
    }

    setVisible(true);

    // Skip the confetti for people who prefer reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const colors = ['#10b981', '#f59e0b', '#ef4444', '#3b82f6'];
    const end = Date.now() + 1500;

    (function frame() {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
  }, [storageKey]);

  const handleDismiss = () => {
    try {
      localStorage.setItem(storageKey, '1');
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="relative flex items-start gap-3 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-amber-50 p-4 pr-10 shadow-sm">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
        <PartyPopper className="h-5 w-5" />
      </div>

      <div>
        <p className="text-sm font-extrabold text-slate-900">
          Congratulations! You have received your payout 🎉
        </p>
        <p className="mt-0.5 text-xs text-slate-600">
          <span className="font-bold text-emerald-700">{formatCurrency(amount)}</span>{' '}
          was paid out to you on{' '}
          {new Date(receivedAt).toLocaleDateString('en-KE', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
          . Thank you for saving with Milimani Brothers.
        </p>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss"
        className="absolute right-3 top-3 rounded-md p-1 text-slate-400 hover:bg-white/70 hover:text-slate-600 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}