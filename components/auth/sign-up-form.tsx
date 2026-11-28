'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LANGS, type Lang, isLang } from '@/lib/i18n'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'

export function SignUpForm() {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [lang, setLang] = useState<Lang>('en')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isSupabaseConfigured()) {
      setError('Supabase is not configured yet, so sign-up is unavailable.')
      return
    }
    if (fullName.trim().length < 2) return setError('Please enter your name.')
    if (password.length < 8) return setError('Password must be at least 8 characters.')

    setLoading(true)
    setError(null)
    const { data, error } = await createClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
        data: { full_name: fullName.trim(), preferred_language: lang },
      },
    })
    setLoading(false)

    if (error) {
      if (error.code === 'weak_password') setError('That password is too weak. Use at least 8 characters with a mix of letters and numbers.')
      else if (error.status === 429 || error.code === 'over_email_send_rate_limit')
        setError('Too many sign-up attempts. Please wait a while and try again.')
      else if (error.code === 'email_address_invalid') setError('Please use a valid, real email address.')
      else if (error.code === 'email_address_not_authorized')
        setError('This project can only send confirmation emails to approved addresses. Configure custom SMTP to allow any email.')
      else setError('We could not create your account. Please check your details and try again.')
      return
    }

    document.cookie = `vs_lang=${lang}; path=/; max-age=31536000; samesite=lax`
    if (data.session) {
      router.push('/dashboard')
      router.refresh()
    } else {
      router.push('/auth/sign-up-success')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Full name</Label>
        <Input id="name" required autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11" />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.in"
          className="h-11"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby="password-hint"
          className="h-11"
        />
        <p id="password-hint" className="text-xs text-muted-foreground">At least 8 characters.</p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium">Preferred language</legend>
        <div className="grid grid-cols-3 gap-2">
          {LANGS.map((l) => (
            <label
              key={l.code}
              className="flex h-11 cursor-pointer items-center justify-center rounded-lg border border-input text-sm font-medium has-checked:border-accent has-checked:bg-accent/10 has-checked:text-accent has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="lang"
                value={l.code}
                checked={lang === l.code}
                onChange={(e) => isLang(e.target.value) && setLang(e.target.value)}
                className="sr-only"
              />
              {l.native}
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="h-11" disabled={loading}>
        {loading && <Loader2 className="animate-spin" aria-hidden />}
        {loading ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  )
}
