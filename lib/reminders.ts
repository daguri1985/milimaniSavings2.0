import { formatCurrency } from '@/lib/utils';

export type ReminderTone = 'urgent' | 'info' | 'success';

export interface Reminder {
  id: string; // changes every day, so a dismissed reminder returns the next day
  tone: ReminderTone;
  title: string;
  message: string;
}

// ---- Season dates (change these when your calendar changes) ----
const SEASON_END = '2026-12-24'; // closing and payout day
const NEW_SEASON_START = '2027-01-01';
const SEASON_TARGET = 2000;

interface ReminderInput {
  memberName: string;
  totalSaved: number; // total paid in this season
  hasReceivedPayout: boolean;
  today?: string; // yyyy-mm-dd, only for testing
}

// Today's date in Nairobi, as yyyy-mm-dd
function nairobiToday(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Nairobi' });
}

function daysBetween(from: string, to: string): number {
  const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10));
  const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10));
  return Math.round((b - a) / 86_400_000);
}

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`;
}

export function getReminder(input: ReminderInput): Reminder | null {
  const today = input.today ?? nairobiToday();
  const firstName = input.memberName.trim().split(' ')[0] || 'Member';

  // Before the season closes
  if (today < SEASON_END) {
    const daysLeft = daysBetween(today, SEASON_END);

        if (input.hasReceivedPayout) return null;

    if (input.totalSaved < SEASON_TARGET) {
      const deficit = SEASON_TARGET - input.totalSaved;
      return {
        id: `deficit-${today}`,
        tone: 'urgent',
        title: `${firstName}, the season closes in ${plural(daysLeft, 'day')}`,
        message: `You are ${formatCurrency(deficit)} short of the ${formatCurrency(
          SEASON_TARGET
        )} target. Send your contribution before 24 December to clear it.`,
      };
    }

    return {
      id: `complete-${today}`,
      tone: 'success',
      title: `Well done, ${firstName}!`,
      message: `Your ${formatCurrency(
        SEASON_TARGET
      )} target is complete. Payout day is 24 December, ${plural(daysLeft, 'day')} to go.`,
    };
  }

  // Payout day
  if (today === SEASON_END) {
    return {
      id: `payout-day-${today}`,
      tone: 'info',
      title: input.hasReceivedPayout
        ? `Thank you, ${firstName}!`
        : `Today is payout day, ${firstName}`,
      message: input.hasReceivedPayout
        ? 'Your payout has been received. See you in the new season.'
        : 'Watch your M-Pesa for your payout today. Contact the treasurer if it has not arrived by the end of the day.',
    };
  }
    if (input.hasReceivedPayout) return null;
  // Between seasons
  if (today < NEW_SEASON_START) {
    const daysToStart = daysBetween(today, NEW_SEASON_START);
    return {
      id: `new-season-${today}`,
      tone: 'info',
      title: `A new season starts in ${plural(daysToStart, 'day')}`,
      message: 'Saving begins again on 1 January 2027. Get your first contribution ready.',
    };
  }

  // From 1 January: nothing yet (needs the new season rules)
  return null;
}