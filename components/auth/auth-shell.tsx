import { Brand } from '@/components/brand'
import { SetupNotice } from '@/components/setup-notice'

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh">
      <aside className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div
          aria-hidden
          className="absolute -right-32 -top-32 size-96 rounded-full bg-sidebar-primary/20 blur-3xl"
        />
        <Brand inverted className="relative" />
        <div className="relative flex flex-col gap-4">
          <p className="text-balance text-3xl font-semibold leading-tight text-white">
            {'"Bolo, aur kaam ho jaaye."'}
          </p>
          <p className="max-w-sm text-pretty leading-relaxed text-sidebar-foreground/80">
            Five everyday services – civic help, shop accounts, learning, elder care and health notes – in one
            voice-first app that speaks Telugu, Hindi and English.
          </p>
        </div>
        <p className="relative text-xs text-sidebar-foreground/60">Hackathon prototype · Your data stays private to your account.</p>
      </aside>
      <main className="flex flex-1 flex-col items-center justify-center px-5 py-10">
        <div className="flex w-full max-w-sm flex-col gap-6">
          <Brand className="lg:hidden" />
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <SetupNotice />
          {children}
        </div>
      </main>
    </div>
  )
}
