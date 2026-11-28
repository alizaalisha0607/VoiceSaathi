'use client'

import Link from 'next/link'
import { useState } from 'react'
import useSWR, { useSWRConfig } from 'swr'
import { toast } from 'sonner'
import { ArrowUpRight, BellRing, Database, IndianRupee, Inbox, Landmark, Loader2, Plus, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/language-provider'
import { VoiceAssistant } from '@/components/dashboard/voice-assistant'
import { EmptyState, ErrorBox, LoadingRows, Section, formatINR } from '@/components/app/page-header'
import { MODULES, type ModuleId, getModule } from '@/lib/modules'
import { loadSampleData } from '@/lib/sample-data'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type Activity = { id: string; module: ModuleId; title: string; at: string }

type Overview = {
  todaySales: number
  monthProfit: number
  pendingToday: number
  complaints: number
  activity: Activity[]
  isEmpty: boolean
}

async function fetchOverview(): Promise<Overview> {
  const supabase = createClient()
  const now = new Date()
  const today = now.toLocaleDateString('en-CA')
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toLocaleDateString('en-CA')

  const [txns, reminders, complaints, study, health, recentTx] = await Promise.all([
    supabase.from('transactions').select('type, amount, txn_date').gte('txn_date', monthStart),
    supabase.from('reminders').select('id, title, completed, remind_date, created_at').order('created_at', { ascending: false }),
    supabase.from('complaints').select('id, title, created_at').order('created_at', { ascending: false }),
    supabase.from('study_history').select('id, question, created_at').order('created_at', { ascending: false }).limit(3),
    supabase.from('health_summaries').select('id, summary, created_at').order('created_at', { ascending: false }).limit(3),
    supabase.from('transactions').select('id, type, amount, description, created_at').order('created_at', { ascending: false }).limit(3),
  ])
  const err = [txns, reminders, complaints, study, health, recentTx].find((r) => r.error)?.error
  if (err) throw new Error(err.message)

  const tx = txns.data ?? []
  const todaySales = tx.filter((t) => t.type === 'sale' && t.txn_date === today).reduce((s, t) => s + Number(t.amount), 0)
  const monthProfit = tx.reduce((s, t) => s + (t.type === 'sale' ? Number(t.amount) : -Number(t.amount)), 0)
  const pendingToday = (reminders.data ?? []).filter((r) => !r.completed && r.remind_date <= today).length

  const activity: Activity[] = [
    ...(complaints.data ?? []).slice(0, 3).map((c) => ({ id: c.id, module: 'seva' as const, title: `Complaint: ${c.title}`, at: c.created_at })),
    ...(recentTx.data ?? []).map((t) => ({
      id: t.id,
      module: 'dukaan' as const,
      title: `${t.type === 'sale' ? 'Sale' : 'Expense'} ${formatINR(Number(t.amount))}${t.description ? ` – ${t.description}` : ''}`,
      at: t.created_at,
    })),
    ...(study.data ?? []).map((s) => ({ id: s.id, module: 'study' as const, title: `Asked: ${s.question}`, at: s.created_at })),
    ...(reminders.data ?? []).slice(0, 3).map((r) => ({ id: r.id, module: 'elder' as const, title: `Reminder: ${r.title}`, at: r.created_at })),
    ...(health.data ?? []).map((h) => ({ id: h.id, module: 'health' as const, title: `Health summary: ${h.summary.slice(0, 70)}…`, at: h.created_at })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 8)

  return {
    todaySales,
    monthProfit,
    pendingToday,
    complaints: complaints.data?.length ?? 0,
    activity,
    isEmpty: activity.length === 0,
  }
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  return `${Math.round(hrs / 24)} d ago`
}

const QUICK_ACTIONS: { label: string; module: ModuleId }[] = [
  { label: 'Add a sale', module: 'dukaan' },
  { label: 'New complaint', module: 'seva' },
  { label: 'Ask a question', module: 'study' },
  { label: 'Add reminder', module: 'elder' },
  { label: 'Symptom summary', module: 'health' },
]

export function DashboardView({ name }: { name: string }) {
  const { t } = useLanguage()
  const { mutate } = useSWRConfig()
  const { data, error, isLoading, mutate: refresh } = useSWR('dashboard-overview', fetchOverview)
  const [seeding, setSeeding] = useState(false)

  async function seed() {
    setSeeding(true)
    try {
      await loadSampleData()
      await mutate(() => true)
      toast.success('Sample data added to your account')
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not add sample data')
    } finally {
      setSeeding(false)
    }
  }

  const stats = [
    { label: "Today's sales", value: data ? formatINR(data.todaySales) : '–', icon: IndianRupee },
    { label: 'Profit this month', value: data ? formatINR(data.monthProfit) : '–', icon: TrendingUp },
    { label: 'Reminders due', value: data ? String(data.pendingToday) : '–', icon: BellRing },
    { label: 'Saved complaints', value: data ? String(data.complaints) : '–', icon: Landmark },
  ]

  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-balance md:text-3xl">
          {t('welcome')}, {name}
        </h1>
        <p className="text-muted-foreground text-pretty">{t('welcomeSub')}</p>
      </div>

      <VoiceAssistant />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col gap-2 rounded-2xl border bg-card p-4 shadow-xs">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <s.icon className="size-4 text-accent" aria-hidden />
              {s.label}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">{isLoading ? '…' : s.value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="services-heading" className="flex flex-col gap-3">
        <h2 id="services-heading" className="text-lg font-semibold">
          {t('services')}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {MODULES.map((m) => (
            <li key={m.id}>
              <Link
                href={m.href}
                className={cn(
                  'group flex h-full flex-col gap-3 rounded-2xl border bg-gradient-to-br p-4 shadow-xs transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50',
                  m.tint,
                )}
              >
                <span className="flex items-center justify-between">
                  <span className={cn('flex size-10 items-center justify-center rounded-xl', m.iconTint)}>
                    <m.icon className="size-5" aria-hidden />
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
                <span className="font-semibold">{t(m.nameKey)}</span>
                <span className="text-sm leading-snug text-muted-foreground">{t(m.descKey)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Section title={t('recent')} className="lg:col-span-2">
          {isLoading ? (
            <LoadingRows />
          ) : error ? (
            <ErrorBox message={error.message} onRetry={() => refresh()} />
          ) : data?.isEmpty ? (
            <div className="flex flex-col gap-4">
              <EmptyState icon={Inbox} title="No activity yet" description="Use the voice assistant above, or load sample data to explore every module." />
              <Button onClick={seed} disabled={seeding} variant="outline" className="h-10 self-center">
                {seeding ? <Loader2 className="animate-spin" aria-hidden /> : <Database aria-hidden />}
                Load sample data
              </Button>
            </div>
          ) : (
            <ul className="flex flex-col divide-y">
              {data?.activity.map((a) => {
                const m = getModule(a.module)
                return (
                  <li key={`${a.module}-${a.id}`}>
                    <Link href={m.href} className="flex items-center gap-3 py-3 outline-none hover:bg-muted/40 focus-visible:bg-muted/60">
                      <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-lg', m.iconTint)}>
                        <m.icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm">{a.title}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(a.at)}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>

        <Section title={t('quickActions')}>
          <ul className="flex flex-col gap-2">
            {QUICK_ACTIONS.map((q) => {
              const m = getModule(q.module)
              return (
                <li key={q.label}>
                  <Link
                    href={m.href}
                    className="flex h-12 items-center gap-3 rounded-xl border px-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <span className={cn('flex size-8 items-center justify-center rounded-lg', m.iconTint)}>
                      <Plus className="size-4" aria-hidden />
                    </span>
                    {q.label}
                  </Link>
                </li>
              )
            })}
          </ul>
          {!data?.isEmpty && (
            <Button onClick={seed} disabled={seeding} variant="ghost" className="h-9 text-muted-foreground">
              {seeding ? <Loader2 className="animate-spin" aria-hidden /> : <Database aria-hidden />}
              Add more sample data
            </Button>
          )}
        </Section>
      </div>
    </>
  )
}
