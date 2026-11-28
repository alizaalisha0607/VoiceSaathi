'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Copy, FileText, Info, Loader2, Pencil, Save, Sparkles, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { VoiceInput } from '@/components/voice/voice-input'
import { useLanguage } from '@/components/language-provider'
import { EmptyState, ErrorBox, LoadingRows, ModeBadge, ModuleHeader, Section, formatDate } from '@/components/app/page-header'
import { Field, confirmDelete, selectClass } from '@/components/app/form-bits'
import { detectComplaintCategory } from '@/lib/intent'
import { createClient } from '@/lib/supabase/client'
import type { Complaint, ComplaintCategory, ComplaintStatus } from '@/lib/types'
import { describeError, useRows } from '@/lib/use-rows'
import { cn } from '@/lib/utils'

const CATEGORIES: { value: ComplaintCategory; label: string }[] = [
  { value: 'water', label: 'Water supply' },
  { value: 'electricity', label: 'Electricity' },
  { value: 'roads', label: 'Roads' },
  { value: 'sanitation', label: 'Sanitation' },
  { value: 'streetlights', label: 'Streetlights' },
  { value: 'other', label: 'Other' },
]

const STATUSES: { value: ComplaintStatus; label: string; tone: string }[] = [
  { value: 'draft', label: 'Draft', tone: 'bg-muted text-foreground' },
  { value: 'ready', label: 'Ready to file', tone: 'bg-accent/15 text-accent' },
  { value: 'filed_offline', label: 'Filed by me', tone: 'bg-primary/10 text-primary' },
  { value: 'resolved', label: 'Resolved', tone: 'bg-success/15 text-success' },
]

const statusMeta = (s: ComplaintStatus) => STATUSES.find((x) => x.value === s)!
const categoryLabel = (c: ComplaintCategory) => CATEGORIES.find((x) => x.value === c)?.label ?? c

function titleFrom(text: string) {
  const first = text.split(/[.!?।\n]/)[0].trim()
  return first.length > 80 ? `${first.slice(0, 77)}…` : first
}

type FormState = {
  category: ComplaintCategory
  title: string
  description: string
  location: string
  draft: string
  status: ComplaintStatus
}

function emptyForm(text = ''): FormState {
  return {
    category: text ? detectComplaintCategory(text) : 'water',
    title: text ? titleFrom(text) : '',
    description: text,
    location: '',
    draft: '',
    status: 'draft',
  }
}

export function SevaView({ initialText }: { initialText: string }) {
  const { lang } = useLanguage()
  const { data, error, isLoading, mutate } = useRows<Complaint>('complaints')
  const [form, setForm] = useState<FormState>(() => emptyForm(initialText))
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draftMode, setDraftMode] = useState<'ai' | 'demo' | null>(null)
  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }))

  function validate() {
    if (form.title.trim().length < 3) return 'Please add a short title (at least 3 characters).'
    if (form.description.trim().length < 5) return 'Please describe the problem (at least 5 characters).'
    if (form.location.trim().length < 2) return 'Please add the location (street, area, ward or village).'
    return null
  }

  async function generateDraft() {
    const problem = validate()
    if (problem) return setFormError(problem)
    setFormError(null)
    setGenerating(true)
    try {
      const res = await fetch('/api/seva/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: form.category, title: form.title, description: form.description, location: form.location, lang }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error ?? 'Could not generate a draft')
      set('draft', json.draft)
      setDraftMode(json.mode)
    } catch (e) {
      setFormError(describeError(e))
    } finally {
      setGenerating(false)
    }
  }

  async function save() {
    const problem = validate()
    if (problem) return setFormError(problem)
    setFormError(null)
    setSaving(true)
    const payload = {
      category: form.category,
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      draft: form.draft.trim() || null,
      status: form.status,
    }
    const supabase = createClient()
    const { error } = editingId
      ? await supabase.from('complaints').update({ ...payload, updated_at: new Date().toISOString() }).eq('id', editingId)
      : await supabase.from('complaints').insert(payload)
    setSaving(false)
    if (error) return setFormError(error.message)
    toast.success(editingId ? 'Complaint updated' : 'Complaint saved to your account')
    reset()
    mutate()
  }

  function reset() {
    setForm(emptyForm())
    setEditingId(null)
    setDraftMode(null)
    setFormError(null)
  }

  function startEdit(c: Complaint) {
    setEditingId(c.id)
    setForm({ category: c.category, title: c.title, description: c.description, location: c.location, draft: c.draft ?? '', status: c.status })
    setDraftMode(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function remove(id: string) {
    if (!confirmDelete('complaint')) return
    const { error } = await createClient().from('complaints').delete().eq('id', id)
    if (error) return toast.error(error.message)
    if (editingId === id) reset()
    toast.success('Complaint deleted')
    mutate()
  }

  async function changeStatus(id: string, status: ComplaintStatus) {
    const { error } = await createClient().from('complaints').update({ status, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) return toast.error(error.message)
    mutate()
  }

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Draft copied to clipboard')
    } catch {
      toast.error('Copy failed. Please select the text and copy it manually.')
    }
  }

  return (
    <>
      <ModuleHeader id="seva" />

      <div className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
        <p className="text-pretty leading-relaxed">
          VoiceSeva helps you <strong>prepare</strong> a clear complaint. It does <strong>not</strong> submit anything to
          government departments. Copy the draft and submit it yourself at your municipal office, helpline or official
          grievance portal.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Section
          title={editingId ? 'Edit complaint' : 'New complaint'}
          description="Speak or type. The category is suggested from your words."
          className="lg:col-span-3"
          action={
            editingId ? (
              <Button variant="ghost" onClick={reset}>
                <X aria-hidden /> Cancel edit
              </Button>
            ) : undefined
          }
        >
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <VoiceInput
              id="complaint-description"
              label="Describe the problem"
              required
              rows={4}
              value={form.description}
              onChange={(v) => {
                setForm((f) => ({
                  ...f,
                  description: v,
                  title: f.title || titleFrom(v),
                  category: f.category === 'water' && !f.description ? detectComplaintCategory(v) : f.category,
                }))
              }}
              placeholder="e.g. There has been no water supply in our street for three days"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="complaint-category" label="Category" required>
                <select
                  id="complaint-category"
                  value={form.category}
                  onChange={(e) => set('category', e.target.value as ComplaintCategory)}
                  className={selectClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field id="complaint-status" label="Status">
                <select
                  id="complaint-status"
                  value={form.status}
                  onChange={(e) => set('status', e.target.value as ComplaintStatus)}
                  className={selectClass}
                >
                  {STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field id="complaint-title" label="Title" required>
              <Input id="complaint-title" value={form.title} onChange={(e) => set('title', e.target.value)} maxLength={200} className="h-10" />
            </Field>
            <Field id="complaint-location" label="Location" required>
              <Input
                id="complaint-location"
                value={form.location}
                onChange={(e) => set('location', e.target.value)}
                placeholder="Street, area, ward / village, city"
                maxLength={300}
                className="h-10"
              />
            </Field>

            {form.draft && (
              <Field id="complaint-draft" label="Complaint letter (editable)">
                <div className="flex items-center gap-2">{draftMode && <ModeBadge mode={draftMode} />}</div>
                <Textarea id="complaint-draft" value={form.draft} onChange={(e) => set('draft', e.target.value)} rows={12} className="font-mono text-sm" />
              </Field>
            )}

            {formError && <ErrorBox message={formError} />}

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={generateDraft} disabled={generating} className="h-10">
                {generating ? <Loader2 className="animate-spin" aria-hidden /> : <Sparkles aria-hidden />}
                {form.draft ? 'Regenerate draft' : 'Generate draft'}
              </Button>
              {form.draft && (
                <Button type="button" variant="outline" onClick={() => copy(form.draft)} className="h-10">
                  <Copy aria-hidden /> Copy
                </Button>
              )}
              <Button type="submit" disabled={saving} className="h-10">
                {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
                {editingId ? 'Update' : 'Save complaint'}
              </Button>
            </div>
          </form>
        </Section>

        <Section title="Your complaints" description="Saved privately in your account." className="lg:col-span-2">
          {isLoading ? (
            <LoadingRows />
          ) : error ? (
            <ErrorBox message={error.message} onRetry={() => mutate()} />
          ) : !data?.length ? (
            <EmptyState icon={FileText} title="No complaints yet" description="Your saved complaint drafts will appear here." />
          ) : (
            <ul className="flex flex-col gap-3">
              {data.map((c) => {
                const meta = statusMeta(c.status)
                return (
                  <li key={c.id} className={cn('flex flex-col gap-2 rounded-xl border p-3', editingId === c.id && 'border-accent ring-2 ring-accent/20')}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <p className="font-medium leading-snug">{c.title}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {categoryLabel(c.category)} · {c.location} · {formatDate(c.created_at)}
                        </p>
                      </div>
                      <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-medium', meta.tone)}>{meta.label}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      <label className="sr-only" htmlFor={`status-${c.id}`}>
                        Change status
                      </label>
                      <select
                        id={`status-${c.id}`}
                        value={c.status}
                        onChange={(e) => changeStatus(c.id, e.target.value as ComplaintStatus)}
                        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      {c.draft && (
                        <Button size="sm" variant="ghost" onClick={() => copy(c.draft!)}>
                          <Copy aria-hidden /> Copy
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => startEdit(c)}>
                        <Pencil aria-hidden /> Edit
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => remove(c.id)}>
                        <Trash2 aria-hidden /> Delete
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Section>
      </div>
    </>
  )
}
