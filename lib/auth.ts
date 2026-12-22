// lib/auth.ts
import 'server-only'
import { createClient } from '@/lib/supabase-server'

export interface AuthUser {
  id: string
  email: string
  role: string
  isAdmin: boolean
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const supabase = await createClient()

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  if (error || !user) return null

  const { data: member } = await supabase
    .from('members')
    .select('role, status')
    .eq('user_id', user.id)
    .maybeSingle()

  const isActive = !member?.status || member.status.toLowerCase() === 'active'
  const role = isActive ? (member?.role?.toLowerCase() ?? 'member') : 'member'

  return {
    id: user.id,
    email: user.email ?? '',
    role,
    isAdmin: role === 'admin' || role === 'super_admin',
  }
}