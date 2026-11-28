import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Log in – VoiceSaathi' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue to your VoiceSaathi dashboard.">
      <LoginForm next={next} />
    </AuthShell>
  )
}
