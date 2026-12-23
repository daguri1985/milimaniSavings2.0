export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { Wallet, Users, Calendar, UserCheck } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import SavingsChart from '@/components/dashboard/SavingsChart';
import RecentActivity from '@/components/dashboard/RecentActivity';
import { formatCurrency } from '@/lib/utils';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import {
  getRecentTransactions,
  getDashboardStats,
  getMembersList,
  getMonthlyProgression,
} from '@/app/actions/dashboard';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { createClient } from '@/lib/supabase-server'; // NEW

import PersonalMilestoneCard from '@/components/dashboard/PersonalMilestoneCard';
import RecordPayoutButton from '@/components/dashboard/RecordPayoutButton'; // NEW
import RecentPayouts from '@/components/dashboard/RecentPayouts';
import { getRecentPayouts, getMyLatestPayout } from '@/app/actions/payouts';
import PayoutCongratsBanner from '@/components/dashboard/PayoutCongratsBanner';
import ReminderBanner from '@/components/dashboard/ReminderBanner';
import { getReminder } from '@/lib/reminders';

interface MemberRecord {
  id: string;
  role: string;
  email?: string | null;
  phone?: string | null;
}

interface ContributionRecord {
  amount_paid: number | string;
}

const MONTHLY_TARGET = 400; // KSh 400 per month
const SEASON_MONTHS = 5; // August to December (5 months)
const REQUIRED_MONTHS_TO_DATE = 2; // August + September
const EXPECTED_AMOUNT_TO_DATE = MONTHLY_TARGET * REQUIRED_MONTHS_TO_DATE; // KSh 800

export default async function DashboardPage() {
  const [user, stats, recentTransactions, members, monthlyProgression] = await Promise.all([
    getCurrentUser(),
    getDashboardStats(),
    getRecentTransactions(5),
    getMembersList(),
    getMonthlyProgression(),
  ]);

  let isAdmin = false;
  const recentPayouts = await getRecentPayouts(5);
  const myLatestPayout = await getMyLatestPayout();
  let userTotalSaved = 0;
  let userTotalReceived = 0; // NEW

  const userEmail = user?.email?.trim().toLowerCase();

  if (userEmail) {
    const { data: dbMember } = await supabase
      .from('members')
      .select('id, role, email')
      .ilike('email', userEmail)
      .maybeSingle<MemberRecord>();

    let currentMember: MemberRecord | null = dbMember;

    if (!currentMember && members && members.length > 0) {
      const found = (members as MemberRecord[]).find(
        (m) => m.email?.trim().toLowerCase() === userEmail
      );
      if (found) {
        currentMember = found;
      }
    }

    if (currentMember) {
      isAdmin = currentMember.role === 'admin';

      const { data: userContributions, error: contributionErr } = await supabase
        .from('contributions')
        .select('amount_paid')
        .eq('member_id', currentMember.id);

      if (contributionErr) {
        console.error('[Dashboard] Contributions query error:', contributionErr.message);
      }

      if (userContributions && userContributions.length > 0) {
        userTotalSaved = (userContributions as ContributionRecord[]).reduce((sum, item) => {
          const val = Number(item.amount_paid);
          return sum + (isNaN(val) ? 0 : val);
        }, 0);
      }

      // NEW: payouts this member has actually received
      const serverSupabase = await createClient();
      const { data: userPayouts, error: payoutErr } = await serverSupabase
        .from('payouts')
        .select('amount')
        .eq('member_id', currentMember.id)
        .not('received_at', 'is', null);

      if (payoutErr) {
        console.error('[Dashboard] Payouts query error:', payoutErr.message);
      }

      userTotalReceived = (userPayouts ?? []).reduce(
        (sum, p) => sum + (Number(p.amount) || 0),
        0
      );
    }
  }

  const userDeficit = Math.max(0, EXPECTED_AMOUNT_TO_DATE - userTotalSaved);
  const isUpToDate = userTotalSaved >= EXPECTED_AMOUNT_TO_DATE;
  const mySavings = userTotalSaved - userTotalReceived; // NEW
  const myName =
  (members as { email?: string | null; full_name?: string | null }[] | undefined)?.find(
    (m) => m.email?.trim().toLowerCase() === userEmail
  )?.full_name ?? 'Member';

const reminder = userEmail
  ? getReminder({
      memberName: myName,
      totalSaved: userTotalSaved,
      hasReceivedPayout: userTotalReceived > 0,
    })
  : null;

  // Correct dynamic group target calculation: Active Members × 400 KES × 5 Months
  const activeMemberCount = stats.totalMembers || (members ? members.length : 0);
  const dynamicTotalTarget = activeMemberCount * MONTHLY_TARGET * SEASON_MONTHS;
  const dynamicProgressPercentage = dynamicTotalTarget > 0
    ? Math.min(100, Math.round((stats.totalSaved / dynamicTotalTarget) * 100))
    : 0;

  return (
    <div className="space-y-6">
      {myLatestPayout && (
        <PayoutCongratsBanner
          payoutId={myLatestPayout.id}
          amount={myLatestPayout.amount}
          receivedAt={myLatestPayout.receivedAt}
        />
      )}
            {reminder && (
        <ReminderBanner
          id={reminder.id}
          tone={reminder.tone}
          title={reminder.title}
          message={reminder.message}
        />
      )}
      <DashboardHeader
        members={members}
        isAdmin={isAdmin}
      />

      {/* NEW: admin-only payout button */}
      {isAdmin && <RecordPayoutButton members={members} />}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. My Savings: total saved minus amount received */}
        <StatCard
          title="My Savings"
          value={formatCurrency(mySavings)} // CHANGED
          subtitle={
            userDeficit > 0
              ? `Deficit: ${formatCurrency(userDeficit)} (Aug–Dec)`
              : 'Up to date for Aug to Dec 🎉'
          }
          icon={UserCheck}
          variant={isUpToDate ? 'success' : 'warning'}
          trend={isUpToDate ? 'On Track' : `Behind by ${formatCurrency(userDeficit)}`}
        />

        {/* 2. Total Funds Saved */}
        <StatCard
          title="Total Funds Saved"
          value={formatCurrency(stats.totalSaved)}
          subtitle={`Target: ${formatCurrency(dynamicTotalTarget)}`}
          icon={Wallet}
          variant="info"
          trend={`${dynamicProgressPercentage}% Goal`}
        />

        {/* 3. Active Members */}
        <StatCard
          title="Active Members"
          value={`${activeMemberCount} Members`}
          subtitle="100% Onboarded"
          icon={Users}
          variant="purple"
        />

        {/* 4. Season Duration */}
        <StatCard
          title="Season Duration"
          value="22 Weeks"
          subtitle="August to December"
          icon={Calendar}
          variant="default"
        />

        {/* 5. Personal Milestone Goal Card (unchanged: still uses total paid in) */}
        <PersonalMilestoneCard
          userTotalSaved={userTotalSaved}
          seasonTarget={2000}
          members={members}
        />
      </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <SavingsChart data={monthlyProgression} />
        </div>
        <div className="flex flex-col gap-6">
          <RecentActivity transactions={recentTransactions} />
          <RecentPayouts payouts={recentPayouts} />
        </div>
      </div>
    </div>
  );
}