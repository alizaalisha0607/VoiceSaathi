'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Download, FileHeart, Loader2, Printer, Save, ShieldAlert, Sparkles, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { VoiceInput } from '@/components/voice/voice-input'
import { useLanguage } from '@/components/language-provider'
import { EmptyState, ErrorBox, LoadingRows, ModeBadge, ModuleHeader, Section, formatDate } from '@/components/app/page-header'
import { Field, confirmDelete, selectClass } from '@/components/app/form-bits'
import { createClient } from '@/lib/supabase/client'
import type { HealthSummary } from '@/lib/types'
import { describeError, useRows } from '@/lib/use-rows'
import { cn } from '@/lib/utils'

type Draft = {
  symptoms: string
  duration: string
  severity: '' | 'mild' | 'moderate' | 'severe'
  notes: string
  summary: string
}

const DISCLAIMER =
  'This summary is for communication only. It is not a diagnosis or prescription and does not replace professional medical advice. In an emergency, call 108 or go to the nearest hospital.'

function toText(s: Pick<HealthSummary, 'symptoms' | 'duration' | 'severity' | 'notes' | 'summary' | 'created_at' | 'raw_input'>) {
  return [
    'VoiceSaathi – HealthBol symptom summary',
    `Date: ${formatDate(s.created_at)}`,
    '',
    `Symptoms: ${s.symptoms.join(', ') || 'Not specified'}`,
    `Duration: ${s.duration || 'Not specified'}`,
    `Severity (self-reported): ${s.severity || 'Not specified'}`,
    `Additional notes: ${s.notes || 'None'}`,
    '',
    'Summary:',
    s.summary,
    '',
    'In the patient’s words:',
    s.raw_input,
    '',
    DISCLAIMER,
  ].join('\n')
}

export function HealthView({ initialText }: { initialText: string }) {
  const { lang } = useLanguage()
  const { data, error, isLoading, mutate } = useRows<HealthSummary>('health_summaries')
  const [raw, setRaw] = useState(initialText)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [mode, setMode] = useState<'ai' | 'demo' | null>(null)
  const [busy, setBusy] = useState<'gen' | 'save' | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selected = data?.find((s) => s.id === selectedId) ?? null

  async function generate() {
    if (raw.trim().length < 5) return setFormError('Please describe how you are feeling (at least 5 characters).')
    setFormError(null)
    setBusy('gen')
    try {
      const res = await fetch('/api/health/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: raw.trim(), lang }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not create summary')
      setDraft({
        symptoms: (json.symptoms ?? []).join(', '),
        duration: json.duration ?? '',
        severity: json.severity ?? '',
        notes: json.notes ?? '',
        summary: json.summary ?? '',
      })
      setMode(json.mode)
    } catch (e) {
      setFormError(describeError(e))
    } finally {
      setBusy(null)
    }
  }

  async function save() {
    if (!draft) return
    if (!draft.summary.trim()) return setFormError('Summary cannot be empty.')
    setFormError(null)
    setBusy('save')
    const { data: row, error } = await createClient()
      .from('health_summaries')
      .insert({
        raw_input: raw.trim(),
        symptoms: draft.symptoms.split(',').map((s) => s.trim()).filter(Boolean),
        duration: draft.duration.trim() || null,
        severity: draft.severity || null,
        notes: draft.notes.trim() || null,
        summary: draft.summary.trim(),
      })
      .select('id')
      .single()
    setBusy(null)
    if (error) return setFormError(error.message)
    toast.success('Summary saved')
    setDraft(null)
    setMode(null)
    setRaw('')
    await mutate()
    setSelectedId(row.id)
  }

  async function remove(id: string) {
    if (!confirmDelete('summary')) return
    const { error } = await createClient().from('health_summaries').delete().eq('id', id)
    if (error) return toast.error(error.message)
    if (selectedId === id) setSelectedId(null)
    mutate()
  }

  function download(s: HealthSummary) {
    const blob = new Blob([toText(s)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `health-summary-${s.created_at.slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <ModuleHeader id="health" />

      <div role="note" className="no-print flex gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
        <p className="leading-relaxed">
          <strong>Medical disclaimer:</strong> {DISCLAIMER}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Section title="Describe your symptoms" description="What you feel, since when, and anything else the doctor should know." className="no-print lg:col-span-3">
          <VoiceInput id="health-raw" label="In your own words" required rows={4} value={raw} onChange={setRaw} placeholder="I have fever and body pain since 2 days, took paracetamol once" />
          {formError && <ErrorBox message={formError} />}
          <Button onClick={generate} disabled={busy !== null} variant={draft ? 'outline' : 'default'} className="h-11">
            {busy === 'gen' ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
            {draft ? 'Re-create summary' : 'Create structured summary'}
          </Button>

          {draft && (
            <form
              className="flex flex-col gap-4 border-t pt-4"
              onSubmit={(e) => {
                e.preventDefault()
                void save()
              }}
            >
              {mode && <ModeBadge mode={mode} />}
              <Field id="hs-symptoms" label="Symptoms (comma separated)">
                <Input id="hs-symptoms" value={draft.symptoms} onChange={(e) => setDraft({ ...draft, symptoms: e.target.value })} className="h-10" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field id="hs-duration" label="Duration">
                  <Input id="hs-duration" value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })} placeholder="e.g. 2 days" className="h-10" />
                </Field>
                <Field id="hs-severity" label="How bad does it feel?">
                  <select id="hs-severity" value={draft.severity} onChange={(e) => setDraft({ ...draft, severity: e.target.value as Draft['severity'] })} className={selectClass}>
                    <option value="">Not specified</option>
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </Field>
              </div>
              <Field id="hs-notes" label="Additional notes">
                <Textarea id="hs-notes" value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} rows={2} />
              </Field>
              <Field id="hs-summary" label="Summary for the doctor" required>
                <Textarea id="hs-summary" value={draft.summary} onChange={(e) => setDraft({ ...draft, summary: e.target.value })} rows={5} />
              </Field>
              <Button type="submit" disabled={busy !== null} className="h-11">
                {busy === 'save' ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />} Save summary
              </Button>
            </form>
          )}
        </Section>

        <Section title="Saved summaries" className="no-print lg:col-span-2">
          {isLoading ? (
            <LoadingRows />
          ) : error ? (
            <ErrorBox message={error.message} onRetry={() => mutate()} />
          ) : !data?.length ? (
            <EmptyState icon={FileHeart} title="No summaries yet" description="Saved summaries appear here for your next doctor visit." />
          ) : (
            <ul className="flex flex-col gap-2">
              {data.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(s.id)}
                    aria-pressed={selectedId === s.id}
                    className={cn('flex w-full flex-col gap-1 rounded-xl border p-3 text-left outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50', selectedId === s.id && 'border-accent bg-accent/5')}
                  >
                    <span className="text-sm font-medium">{s.symptoms.join(', ') || 'Symptom summary'}</span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(s.created_at)}
                      {s.duration && ` · ${s.duration}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      {selected && (
        <section aria-labelledby="summary-heading" className="print-area flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 id="summary-heading" className="text-lg font-semibold">
                Symptom summary for doctor visit
              </h2>
              <p className="text-sm text-muted-foreground">Prepared with VoiceSaathi HealthBol on {formatDate(selected.created_at)}</p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer aria-hidden /> Print
              </Button>
              <Button variant="outline" onClick={() => download(selected)}>
                <Download aria-hidden /> Download
              </Button>
              <Button variant="ghost" className="text-destructive" onClick={() => remove(selected.id)}>
                <Trash2 aria-hidden /> Delete
              </Button>
            </div>
          </div>
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Symptoms</dt>
              <dd className="text-sm">{selected.symptoms.join(', ') || 'Not specified'}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Duration</dt>
              <dd className="text-sm">{selected.duration || 'Not specified'}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Severity (self-reported)</dt>
              <dd className="text-sm capitalize">{selected.severity || 'Not specified'}</dd>
            </div>
          </dl>
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Summary</h3>
            <p className="whitespace-pre-line text-sm leading-relaxed">{selected.summary}</p>
          </div>
          {selected.notes && (
            <div className="flex flex-col gap-1">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Additional notes</h3>
              <p className="text-sm leading-relaxed">{selected.notes}</p>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">In the patient&apos;s words</h3>
            <p className="text-sm italic leading-relaxed text-muted-foreground">“{selected.raw_input}”</p>
          </div>
          <p className="border-t pt-3 text-xs text-muted-foreground">{DISCLAIMER}</p>
        </section>
      )}
    </>
  )
}
