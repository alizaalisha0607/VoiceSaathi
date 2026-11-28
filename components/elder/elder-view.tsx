'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { AlarmClock, Check, Info, Loader2, Phone, Pill, Plus, Trash2, Undo2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { VoiceInput } from '@/components/voice/voice-input'
import { EmptyState, ErrorBox, LoadingRows, ModuleHeader, Section, formatDate } from '@/components/app/page-header'
import { Field, confirmDelete, selectClass } from '@/components/app/form-bits'
import { createClient } from '@/lib/supabase/client'
import type { EmergencyContact, Reminder } from '@/lib/types'
import { useRows } from '@/lib/use-rows'
import { cn } from '@/lib/utils'

const localDate = (d = new Date()) => d.toLocaleDateString('en-CA')

function guessTime(text: string) {
  const m = text.toLowerCase().match(/(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|बजे|గంటలకు)?/)
  if (!m) return ''
  let h = Number(m[1])
  const min = m[2] ?? '00'
  if (m[3] === 'pm' && h < 12) h += 12
  if (m[3] === 'am' && h === 12) h = 0
  if (h > 23) return ''
  return `${String(h).padStart(2, '0')}:${min}`
}

function formatTime(t: string) {
  const [h, m] = t.split(':').map(Number)
  const d = new Date()
  d.setHours(h, m)
  return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
}

const MEDICINE_WORDS = ['medicine', 'tablet', 'pill', 'दवा', 'दवाई', 'गोली', 'మందు', 'మాత్ర']

export function ElderView({ initialText }: { initialText: string }) {
  const reminders = useRows<Reminder>('reminders', [{ column: 'remind_date', ascending: true }, { column: 'remind_time', ascending: true }])
  const contacts = useRows<EmergencyContact>('emergency_contacts', [{ column: 'created_at', ascending: true }])

  const [title, setTitle] = useState(initialText)
  const [kind, setKind] = useState<Reminder['kind']>(MEDICINE_WORDS.some((w) => initialText.toLowerCase().includes(w)) ? 'medicine' : 'daily')
  const [dosage, setDosage] = useState('')
  const [date, setDate] = useState(localDate())
  const [time, setTime] = useState(guessTime(initialText))
  const [repeat, setRepeat] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const [cName, setCName] = useState('')
  const [cPhone, setCPhone] = useState('')
  const [cRelation, setCRelation] = useState('')
  const [cError, setCError] = useState<string | null>(null)

  async function addReminder() {
    if (!title.trim()) return setFormError('Please say or type what to remind you about.')
    if (!time) return setFormError('Please choose a time.')
    setFormError(null)
    setSaving(true)
    const { error } = await createClient()
      .from('reminders')
      .insert({ title: title.trim(), kind, dosage: kind === 'medicine' ? dosage.trim() || null : null, remind_date: date, remind_time: time, repeat_daily: repeat })
    setSaving(false)
    if (error) return setFormError(error.message)
    toast.success('Reminder added')
    setTitle('')
    setDosage('')
    setTime('')
    setRepeat(false)
    reminders.mutate()
  }

  async function complete(r: Reminder) {
    const supabase = createClient()
    if (r.repeat_daily) {
      const next = new Date(`${r.remind_date}T00:00:00`)
      next.setDate(next.getDate() + 1)
      const nextDate = localDate(next) < localDate() ? localDate() : localDate(next)
      const { error } = await supabase.from('reminders').update({ remind_date: nextDate }).eq('id', r.id)
      if (error) return toast.error(error.message)
      toast.success('Done! Moved to the next day.')
    } else {
      const { error } = await supabase.from('reminders').update({ completed: true }).eq('id', r.id)
      if (error) return toast.error(error.message)
      toast.success('Marked as done')
    }
    reminders.mutate()
  }

  async function undo(r: Reminder) {
    const { error } = await createClient().from('reminders').update({ completed: false }).eq('id', r.id)
    if (error) return toast.error(error.message)
    reminders.mutate()
  }

  async function removeReminder(id: string) {
    if (!confirmDelete('reminder')) return
    const { error } = await createClient().from('reminders').delete().eq('id', id)
    if (error) return toast.error(error.message)
    reminders.mutate()
  }

  async function addContact() {
    if (!cName.trim()) return setCError('Please enter a name.')
    if (!/^[0-9+\- ]{6,20}$/.test(cPhone.trim())) return setCError('Please enter a valid phone number (digits, +, - or spaces).')
    setCError(null)
    const { error } = await createClient()
      .from('emergency_contacts')
      .insert({ name: cName.trim(), phone: cPhone.trim(), relation: cRelation.trim() || null })
    if (error) return setCError(error.message)
    toast.success('Contact saved')
    setCName('')
    setCPhone('')
    setCRelation('')
    contacts.mutate()
  }

  async function removeContact(id: string) {
    if (!confirmDelete('contact')) return
    const { error } = await createClient().from('emergency_contacts').delete().eq('id', id)
    if (error) return toast.error(error.message)
    contacts.mutate()
  }

  const all = reminders.data ?? []
  const upcoming = all.filter((r) => !r.completed)
  const done = all.filter((r) => r.completed)
  const today = localDate()

  return (
    <div className="flex flex-col gap-6 text-base">
      <ModuleHeader id="elder" />

      <Section title="Upcoming reminders" description="Tap the big button when you have done it.">
        {reminders.isLoading ? (
          <LoadingRows />
        ) : reminders.error ? (
          <ErrorBox message={reminders.error.message} onRetry={() => reminders.mutate()} />
        ) : !upcoming.length ? (
          <EmptyState icon={AlarmClock} title="Nothing pending" description="Add a reminder below." />
        ) : (
          <ul className="flex flex-col gap-3">
            {upcoming.map((r) => {
              const overdue = r.remind_date < today
              const isToday = r.remind_date === today
              return (
                <li key={r.id} className={cn('flex flex-col gap-3 rounded-2xl border-2 p-4 sm:flex-row sm:items-center', overdue ? 'border-destructive/40 bg-destructive/5' : isToday ? 'border-accent/40 bg-accent/5' : 'border-border')}>
                  <span className={cn('flex size-14 shrink-0 items-center justify-center rounded-2xl', r.kind === 'medicine' ? 'bg-rose-100 text-rose-800' : 'bg-teal-100 text-teal-800')}>
                    {r.kind === 'medicine' ? <Pill className="size-7" aria-hidden /> : <AlarmClock className="size-7" aria-hidden />}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="text-xl font-semibold leading-snug">{r.title}</p>
                    {r.dosage && <p className="text-base text-muted-foreground">{r.dosage}</p>}
                    <p className="text-base font-medium">
                      {formatTime(r.remind_time)} · {isToday ? 'Today' : overdue ? `Missed (${formatDate(r.remind_date)})` : formatDate(r.remind_date)}
                      {r.repeat_daily && <span className="text-muted-foreground"> · every day</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => complete(r)} className="h-14 flex-1 px-6 text-lg sm:flex-none">
                      <Check className="size-6" aria-hidden /> Done
                    </Button>
                    <Button variant="outline" onClick={() => removeReminder(r.id)} className="h-14 w-14" aria-label={`Delete reminder ${r.title}`}>
                      <Trash2 className="size-5 text-destructive" aria-hidden />
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {done.length > 0 && (
          <details className="rounded-xl border p-3">
            <summary className="cursor-pointer text-base font-medium">Completed ({done.length})</summary>
            <ul className="mt-3 flex flex-col gap-2">
              {done.map((r) => (
                <li key={r.id} className="flex items-center gap-3">
                  <Check className="size-5 text-success" aria-hidden />
                  <span className="flex-1 text-muted-foreground line-through">{r.title}</span>
                  <Button variant="ghost" onClick={() => undo(r)} className="h-10">
                    <Undo2 aria-hidden /> Undo
                  </Button>
                  <Button variant="ghost" onClick={() => removeReminder(r.id)} className="h-10" aria-label={`Delete ${r.title}`}>
                    <Trash2 className="text-destructive" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          </details>
        )}
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title="Add a reminder">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              void addReminder()
            }}
          >
            <VoiceInput
              id="rem-title"
              label="What should I remind you?"
              required
              rows={2}
              value={title}
              onChange={(v) => {
                setTitle(v)
                const t = guessTime(v)
                if (t) setTime(t)
                if (MEDICINE_WORDS.some((w) => v.toLowerCase().includes(w))) setKind('medicine')
              }}
              placeholder="Take sugar tablet at 9 pm"
            />
            <div role="radiogroup" aria-label="Reminder type" className="grid grid-cols-3 gap-2">
              {(
                [
                  ['daily', 'Daily task'],
                  ['medicine', 'Medicine'],
                  ['appointment', 'Appointment'],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={kind === v}
                  onClick={() => setKind(v)}
                  className={cn('h-12 rounded-xl border-2 text-base font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50', kind === v ? 'border-primary bg-primary/10 text-primary' : 'hover:bg-muted')}
                >
                  {label}
                </button>
              ))}
            </div>
            {kind === 'medicine' && (
              <Field id="rem-dosage" label="Dosage">
                <Input id="rem-dosage" value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="1 tablet after food" className="h-12 text-base" />
              </Field>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Field id="rem-date" label="Date" required>
                <Input id="rem-date" type="date" value={date} min={localDate()} onChange={(e) => setDate(e.target.value)} className="h-12 text-base" />
              </Field>
              <Field id="rem-time" label="Time" required>
                <Input id="rem-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-12 text-base" />
              </Field>
            </div>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 text-base">
              <input type="checkbox" checked={repeat} onChange={(e) => setRepeat(e.target.checked)} className="size-5 accent-primary" />
              Repeat every day
            </label>
            {formError && <ErrorBox message={formError} />}
            <Button type="submit" disabled={saving} className="h-14 text-lg">
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Plus className="size-5" aria-hidden />} Add reminder
            </Button>
          </form>
        </Section>

        <Section title="Emergency contacts" description="Important numbers, always one tap away.">
          <div className="flex gap-3 rounded-xl bg-muted p-3 text-sm">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <p>“Call” opens your phone&apos;s dialer. VoiceSaathi does not send automatic alerts or make calls by itself.</p>
          </div>
          {contacts.isLoading ? (
            <LoadingRows rows={2} />
          ) : contacts.error ? (
            <ErrorBox message={contacts.error.message} onRetry={() => contacts.mutate()} />
          ) : !contacts.data?.length ? (
            <EmptyState icon={Users} title="No contacts yet" description="Add family members or your doctor." />
          ) : (
            <ul className="flex flex-col gap-2">
              {contacts.data.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-xl border p-3">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-lg font-semibold">{c.name}</span>
                    <span className="text-base text-muted-foreground">
                      {c.phone}
                      {c.relation && ` · ${c.relation}`}
                    </span>
                  </div>
                  <a
                    href={`tel:${c.phone.replace(/[\s-]/g, '')}`}
                    className="flex h-12 items-center gap-2 rounded-xl bg-success px-4 text-base font-semibold text-white outline-none hover:bg-success/90 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Phone className="size-5" aria-hidden /> Call
                  </a>
                  <Button variant="ghost" onClick={() => removeContact(c.id)} className="h-12 w-12" aria-label={`Delete contact ${c.name}`}>
                    <Trash2 className="size-5 text-destructive" aria-hidden />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <form
            className="flex flex-col gap-3 border-t pt-4"
            onSubmit={(e) => {
              e.preventDefault()
              void addContact()
            }}
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="c-name" label="Name" required>
                <Input id="c-name" value={cName} onChange={(e) => setCName(e.target.value)} maxLength={120} className="h-12 text-base" />
              </Field>
              <Field id="c-phone" label="Phone" required>
                <Input id="c-phone" type="tel" inputMode="tel" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="+91 98765 43210" className="h-12 text-base" />
              </Field>
            </div>
            <Field id="c-relation" label="Relation">
              <select id="c-relation" value={cRelation} onChange={(e) => setCRelation(e.target.value)} className={cn(selectClass, 'h-12 text-base')}>
                <option value="">Select (optional)</option>
                {['Son', 'Daughter', 'Spouse', 'Neighbour', 'Family doctor', 'Friend', 'Other'].map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </Field>
            {cError && <ErrorBox message={cError} />}
            <Button type="submit" variant="outline" className="h-12 text-base">
              <Plus aria-hidden /> Save contact
            </Button>
          </form>
        </Section>
      </div>
    </div>
  )
}
