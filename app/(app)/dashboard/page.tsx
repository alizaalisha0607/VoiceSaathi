import type { Metadata } from 'next'
import { DashboardView } from '@/components/dashboard/dashboard-view'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Dashboard – VoiceSaathi' }

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const { data: profile } = user
    ? await supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle()
    : { data: null }
  const name = profile?.full_name || user?.email?.split('@')[0] || 'Friend'
  return <DashboardView name={name} />
}
