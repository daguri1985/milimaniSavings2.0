'use client';

import { useEffect, useState } from 'react';
import { BellRing, CalendarClock, CheckCircle2, X } from 'lucide-react';

interface ReminderBannerProps {
  id: string;
  tone: 'urgent' | 'info' | 'success';
  title: string;
  message: string;
}

const styles = {
  urgent: {
    box: 'border-red-200 bg-red-50',
    icon: 'bg-red-100 text-red-600',
    title: 'text-red-700',
    Icon: BellRing,
  },
  info: {
    box: 'border-blue-200 bg-blue-50',
    icon: 'bg-blue-100 text-blue-600',
    title: 'text-blue-700',
    Icon: CalendarClock,
  },
  success: {
    box: 'border-emerald-200 bg-emerald-50',
    icon: 'bg-emerald-100 text-emerald-600',
    title: 'text-emerald-700',
    Icon: CheckCircle2,
  },
} as const;

export default function ReminderBanner({ id, tone, title, message }: ReminderBannerProps) {
  const storageKey = `reminder-dismissed-${id}`;
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) return;
    } catch {
      // storage unavailable: just show the reminder
    }
    setVisible(true);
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

  const s = styles[tone];
  const Icon = s.Icon;

  return (
    <div className={`relative flex items-start gap-3 rounded-xl border p-4 pr-10 shadow-sm ${s.box}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${s.icon}`}>
        <Icon className="h-5 w-5" />
      </div>

      <div>
        <p className={`text-sm font-extrabold ${s.title}`}>{title}</p>
        <p className="mt-0.5 text-xs text-slate-600">{message}</p>
      </div>

      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss reminder"
        className="absolute right-3 top-3 rounded-md p-1 text-slate-400 hover:bg-white/70 hover:text-slate-600 cursor-pointer"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}