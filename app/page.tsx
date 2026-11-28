import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Languages, Lock, Mic, PencilLine } from 'lucide-react'
import { Brand } from '@/components/brand'
import { buttonVariants } from '@/components/ui/button'
import { MODULES } from '@/lib/modules'
import { translate } from '@/lib/i18n'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server'
import { cn } from '@/lib/utils'

async function getSignedIn() {
  if (!isSupabaseConfigured()) return false
  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  return Boolean(data.user)
}

const STEPS = [
  { icon: Mic, title: 'Speak', text: 'Tap the mic and talk in Telugu, Hindi or English. Typing works too.' },
  { icon: PencilLine, title: 'Review', text: 'See exactly what was heard and fix any word before anything is saved.' },
  { icon: Lock, title: 'Save privately', text: 'Records are stored in your own account, protected by row-level security.' },
]

export default async function LandingPage() {
  const signedIn = await getSignedIn()
  const primaryHref = signedIn ? '/dashboard' : '/auth/sign-up'

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
          <Brand />
          <nav className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/dashboard" className={buttonVariants({ size: 'lg' })}>
                Open dashboard
              </Link>
            ) : (
              <>
                <Link href="/auth/login" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
                  Log in
                </Link>
                <Link href="/auth/sign-up" className={buttonVariants({ size: 'lg' })}>
                  Sign up free
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
          <div aria-hidden className="absolute -left-40 top-10 size-[28rem] rounded-full bg-sidebar-primary/20 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:px-8 lg:grid-cols-2 lg:py-24">
            <div className="flex flex-col gap-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium">
                <Languages className="size-3.5 text-sidebar-primary" aria-hidden />
                English · हिन्दी · తెలుగు
              </span>
              <h1 className="text-balance text-4xl font-semibold leading-tight tracking-tight text-white md:text-5xl">
                Digital services you can simply <span className="text-sidebar-primary">talk to</span>.
              </h1>
              <p className="max-w-lg text-pretty text-lg leading-relaxed text-sidebar-foreground/85">
                VoiceSaathi helps people who prefer speaking over typing – draft a civic complaint, keep shop
                accounts, learn with quizzes, set medicine reminders and prepare notes for the doctor.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href={primaryHref} className={cn(buttonVariants(), 'h-12 bg-sidebar-primary px-5 text-base text-sidebar-primary-foreground hover:bg-sidebar-primary/90')}>
                  {signedIn ? 'Go to dashboard' : 'Get started'}
                  <ArrowRight aria-hidden />
                </Link>
                {!signedIn && (
                  <Link href="/auth/login" className={cn(buttonVariants({ variant: 'outline' }), 'h-12 border-white/25 bg-transparent px-5 text-base text-white hover:bg-white/10 hover:text-white')}>
                    I have an account
                  </Link>
                )}
              </div>
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/10 shadow-2xl">
              <Image
                src="/images/hero.jpg"
                alt="A shopkeeper and an elderly woman speaking into a phone showing the VoiceSaathi app"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 md:px-8" aria-labelledby="services-heading">
          <div className="mb-8 flex flex-col gap-2">
            <h2 id="services-heading" className="text-3xl font-semibold tracking-tight">
              Five services, one voice
            </h2>
            <p className="max-w-2xl text-muted-foreground">Each module works with voice or text and saves only to your private account.</p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => {
              const Icon = m.icon
              return (
                <li key={m.id} className={cn('flex flex-col gap-3 rounded-2xl border bg-gradient-to-br p-6', m.tint)}>
                  <span className={cn('flex size-11 items-center justify-center rounded-xl', m.iconTint)}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-lg font-semibold">{translate('en', m.nameKey)}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{translate('en', m.descKey)}</p>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="border-y bg-muted/50" aria-labelledby="how-heading">
          <div className="mx-auto max-w-6xl px-4 py-16 md:px-8">
            <h2 id="how-heading" className="mb-8 text-3xl font-semibold tracking-tight">
              How it works
            </h2>
            <ol className="grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-3">
                  <span className="flex items-center gap-3">
                    <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <s.icon className="size-5" aria-hidden />
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">Step {i + 1}</span>
                  </span>
                  <h3 className="text-lg font-semibold">{s.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 md:px-8">
          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Honest by design:</strong> VoiceSaathi prepares complaint drafts but does
            not file them with government departments. HealthBol organises symptoms for a doctor visit and never diagnoses
            or prescribes. ElderSaathi shows reminders inside the app and does not send emergency alerts.
          </p>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-8">
          <Brand />
          <p>Built for Bharat · Hackathon prototype</p>
        </div>
      </footer>
    </div>
  )
}
