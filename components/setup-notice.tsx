import { TriangleAlert } from 'lucide-react'
import { isSupabaseConfigured } from '@/lib/supabase/client'

export function SetupNotice() {
  if (isSupabaseConfigured()) return null
  return (
    <div role="alert" className="flex gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-sm">
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Supabase is not configured</p>
        <p className="text-muted-foreground">
          Set <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in the project&apos;s environment
          variables. Nothing can be saved until then.
        </p>
      </div>
    </div>
  )
}
