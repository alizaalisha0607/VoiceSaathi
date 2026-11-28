import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { AppShell } from '@/components/app/app-shell'
import { LanguageProvider } from '@/components/language-provider'
import { SetupNotice } from '@/components/setup-notice'
import { isLang } from '@/lib/i18n'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto flex min-h-svh max-w-lg flex-col justify-center gap-4 p-6">
        <h1 className="text-2xl font-semibold">Setup required</h1>
        <SetupNotice />
      </main>
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, preferred_language')
    .eq('id', user.id)
    .maybeSingle()

  const cookieLang = (await cookies()).get('vs_lang')?.value
  const lang = isLang(profile?.preferred_language) ? profile.preferred_language : isLang(cookieLang) ? cookieLang : 'en'
  const name = profile?.full_name || (user.user_metadata?.full_name as string | undefined) || user.email?.split('@')[0] || 'Friend'

  return (
    <LanguageProvider initialLang={lang} userId={user.id}>
      <AppShell name={name} email={user.email ?? ''}>
        {children}
      </AppShell>
    </LanguageProvider>
  )
}
