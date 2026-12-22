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
  // Admin check on the server, not only in the UI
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
  return { ok: true }
}