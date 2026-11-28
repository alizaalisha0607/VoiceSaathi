'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react'
import { Brand } from '@/components/brand'
import { LanguageSelector } from '@/components/language-selector'
import { useLanguage } from '@/components/language-provider'
import { MODULES } from '@/lib/modules'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const items = [
    { href: '/dashboard', label: t('dashboard'), icon: LayoutDashboard },
    ...MODULES.map((m) => ({ href: m.href, label: t(m.nameKey), icon: m.icon })),
    { href: '/profile', label: t('profile'), icon: Settings },
  ]
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
              active
                ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
            )}
          >
            <Icon className={cn('size-4.5', active && 'text-sidebar-primary')} aria-hidden />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

function UserFooter({ name, email }: { name: string; email: string }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [busy, setBusy] = useState(false)

  async function logout() {
    setBusy(true)
    await createClient().auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-3 border-t border-sidebar-border pt-4">
      <Link href="/profile" className="flex items-center gap-3 rounded-lg p-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring">
        <span className="flex size-9 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-white">{name}</span>
          <span className="truncate text-xs text-sidebar-foreground/70">{email}</span>
        </span>
      </Link>
      <button
        type="button"
        onClick={logout}
        disabled={busy}
        className="flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-sidebar-foreground/80 outline-none hover:bg-sidebar-accent/60 hover:text-white focus-visible:ring-2 focus-visible:ring-sidebar-ring disabled:opacity-60"
      >
        <LogOut className="size-4.5" aria-hidden />
        {busy ? '…' : t('logout')}
      </button>
    </div>
  )
}

export function AppShell({ name, email, children }: { name: string; email: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="flex min-h-svh">
      <aside className="no-print sticky top-0 hidden h-svh w-64 shrink-0 flex-col justify-between bg-sidebar p-4 lg:flex">
        <div className="flex flex-col gap-6">
          <Brand inverted href="/dashboard" className="px-2 pt-1" />
          <NavLinks />
        </div>
        <UserFooter name={name} email={email} />
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-foreground/40" onClick={() => setOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85%] flex-col justify-between bg-sidebar p-4">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <Brand inverted href="/dashboard" className="px-2" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="flex size-10 items-center justify-center rounded-lg text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <NavLinks onNavigate={() => setOpen(false)} />
            </div>
            <UserFooter name={name} email={email} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="flex size-10 items-center justify-center rounded-lg hover:bg-muted lg:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
            <Brand href="/dashboard" className="lg:hidden" />
          </div>
          <LanguageSelector />
        </header>
        <main key={pathname} className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">{children}</div>
        </main>
      </div>
    </div>
  )
}
