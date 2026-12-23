'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase-server'
import { getCurrentUser } from '@/lib/auth'

interface PayoutInput {
  memberId: string
  amount: number
  mpesaCode: string
  paidOn: string // yyyy-mm-dd
}

export async function recordPayout(input: PayoutInput) {
  const user = await getCurrentUser()
  if (!user?.isAdmin) return { ok: false, error: 'Not authorized' }

  const amount = Number(input.amount)
  const mpesaCode = input.mpesaCode.trim().toUpperCase()
  const paidAt = new Date(input.paidOn)

  if (!input.memberId) return { ok: false, error: 'Select a member' }
  if (!Number.isFinite(amount) || amount <= 0)
    return { ok: false, error: 'Enter a valid amount' }
  if (!/^[A-Z0-9]{10}$/.test(mpesaCode))
    return { ok: false, error: 'M-Pesa code must be 10 letters/numbers' }
  if (isNaN(paidAt.getTime()) || paidAt > new Date())
    return { ok: false, error: 'Date cannot be in the future' }

  const supabase = await createClient()
  const { error } = await supabase.from('payouts').insert({
    member_id: input.memberId,
    amount,
    mpesa_code: mpesaCode,
    received_at: paidAt.toISOString(),
  })

  if (error) {
    if (error.code === '23505')
      return { ok: false, error: 'That M-Pesa code is already recorded' }
    return { ok: false, error: error.message }
  }

  revalidatePath('/dashboard')
  revalidatePath('/dashboard/members')
  return { ok: true }
}

export async function getPayoutTotals() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('payouts')
    .select('member_id, amount')
    .not('received_at', 'is', null)

  if (error) {
    console.error('[Members] Payout totals error:', error.message)
    return {} as Record<string, number>
  }

  const totals: Record<string, number> = {}
  for (const p of data ?? []) {
    totals[p.member_id] = (totals[p.member_id] ?? 0) + (Number(p.amount) || 0)
  }
  return totals
}
export async function getRecentPayouts(limit = 10) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('payouts')
    .select('id, amount, mpesa_code, received_at, members(full_name)')
    .not('received_at', 'is', null)
    .order('received_at', { ascending: false })
    .limit(limit)

  if (error) {
    console.error('[Dashboard] Recent payouts error:', error.message)
    return []
  }

  return (data ?? []).map((p) => {
    const member = Array.isArray(p.members) ? p.members[0] : p.members
    return {
      id: p.id as string,
      memberName: (member?.full_name as string) ?? 'Unknown member',
      amount: Number(p.amount) || 0,
      mpesaCode: (p.mpesa_code as string) ?? '',
      receivedAt: p.received_at as string,
    }
  })
}
export async function getAllPayouts() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('payouts')
    .select('id, amount, mpesa_code, received_at, members(full_name)')
    .not('received_at', 'is', null)
    .order('received_at', { ascending: false })

  if (error) {
    console.error('[Payouts] All payouts error:', error.message)
    return []
  }

  return (data ?? []).map((p) => {
    const member = Array.isArray(p.members) ? p.members[0] : p.members
    return {
      id: p.id as string,
      memberName: (member?.full_name as string) ?? 'Unknown member',
      amount: Number(p.amount) || 0,
      mpesaCode: (p.mpesa_code as string) ?? '',
      receivedAt: p.received_at as string,
    }
  })
}
export async function getMyLatestPayout() {
  const user = await getCurrentUser()
  if (!user) return null

  const supabase = await createClient()

  // Find this user's member row
  const { data: member } = await supabase
    .from('members')
    .select('id')
    .eq('user_id', user.id)
    .maybeSingle()

  if (!member) return null

  // Their most recent payout that has actually been received
  const { data: payout, error } = await supabase
    .from('payouts')
    .select('id, amount, received_at')
    .eq('member_id', member.id)
    .not('received_at', 'is', null)
    .order('received_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) {
    console.error('[Dashboard] Latest payout error:', error.message)
    return null
  }

  if (!payout) return null

  return {
    id: payout.id as string,
    amount: Number(payout.amount) || 0,
    receivedAt: payout.received_at as string,
  }
}