'use client'

import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Loader2, Receipt, Save, Trash2, TrendingDown, TrendingUp, Wallet, CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { VoiceInput } from '@/components/voice/voice-input'
import { EmptyState, ErrorBox, LoadingRows, ModuleHeader, Section, formatDate, formatINR } from '@/components/app/page-header'
import { Field, confirmDelete, selectClass } from '@/components/app/form-bits'
import { InventoryPanel } from '@/components/dukaan/inventory-panel'
import { parseTransaction } from '@/lib/intent'
import { createClient } from '@/lib/supabase/client'
import type { Transaction } from '@/lib/types'
import { useRows } from '@/lib/use-rows'
import { cn } from '@/lib/utils'

const CATEGORIES = ['general', 'groceries', 'snacks', 'stock', 'transport', 'utilities', 'rent', 'salary', 'other']
const localDate = (d = new Date()) => d.toLocaleDateString('en-CA')

export function DukaanView({ initialText }: { initialText: string }) {
  const parsedInitial = initialText ? parseTransaction(initialText) : null
  const { data, error, isLoading, mutate } = useRows<Transaction>('transactions', [{ column: 'txn_date' }, { column: 'created_at' }])
  const [voiceText, setVoiceText] = useState(initialText)
  const [type, setType] = useState<'sale' | 'expense'>(parsedInitial?.type ?? 'sale')
  const [amount, setAmount] = useState(parsedInitial?.amount ? String(parsedInitial.amount) : '')
  const [category, setCategory] = useState('general')
  const [description, setDescription] = useState(parsedInitial?.description ?? '')
  const [date, setDate] = useState(localDate())
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(initialText && !parsedInitial?.amount ? 'No amount found in what you said. Please enter the amount.' : null)

  function applyVoice(text: string) {
    setVoiceText(text)
    if (!text.trim()) return
    const p = parseTransaction(text)
    setType(p.type)
    setDescription(p.description)
    if (p.amount) {
      setAmount(String(p.amount))
      setFormError(null)
    }
  }

  async function save() {
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0) return setFormError('Please enter an amount greater than 0.')
    if (value >= 100000000) return setFormError('Amount is too large.')
    if (!date) return setFormError('Please pick a date.')
    setFormError(null)
    setSaving(true)
    const { error } = await createClient()
      .from('transactions')
      .insert({ type, amount: Math.round(value * 100) / 100, category, description: description.trim() || null, txn_date: date })
    setSaving(false)
    if (error) return setFormError(error.message)
    toast.success(`${type === 'sale' ? 'Sale' : 'Expense'} of ${formatINR(value)} saved`)
    setAmount('')
    setDescription('')
    setVoiceText('')
    mutate()
  }

  async function remove(id: string) {
    if (!confirmDelete('transaction')) return
    const { error } = await createClient().from('transactions').delete().eq('id', id)
    if (error) return toast.error(error.message)
    toast.success('Transaction deleted')
    mutate()
  }

  const stats = useMemo(() => {
    const rows = data ?? []
    const today = localDate()
    const month = today.slice(0, 7)
    const sum = (f: (t: Transaction) => boolean) => rows.filter(f).reduce((s, t) => s + Number(t.amount), 0)
    const todaySales = sum((t) => t.type === 'sale' && t.txn_date === today)
    const monthSales = sum((t) => t.type === 'sale' && t.txn_date.startsWith(month))
    const monthExpenses = sum((t) => t.type === 'expense' && t.txn_date.startsWith(month))
    const totalIncome = sum((t) => t.type === 'sale')
    const totalExpenses = sum((t) => t.type === 'expense')

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      const key = localDate(d)
      return {
        day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        Sales: sum((t) => t.type === 'sale' && t.txn_date === key),
        Expenses: sum((t) => t.type === 'expense' && t.txn_date === key),
      }
    })
    return { todaySales, monthSales, monthExpenses, monthProfit: monthSales - monthExpenses, totalIncome, totalExpenses, days }
  }, [data])

  const cards = [
    { label: "Today's sales", value: stats.todaySales, icon: CalendarDays, tone: 'text-accent' },
    { label: 'Sales this month', value: stats.monthSales, icon: TrendingUp, tone: 'text-success' },
    { label: 'Expenses this month', value: stats.monthExpenses, icon: TrendingDown, tone: 'text-destructive' },
    { label: 'Estimated profit (month)', value: stats.monthProfit, icon: Wallet, tone: 'text-primary' },
  ]

  return (
    <>
      <ModuleHeader id="dukaan" />

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="flex flex-col gap-2 rounded-2xl border bg-card p-4 shadow-xs">
            <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <c.icon className={cn('size-4', c.tone)} aria-hidden />
              {c.label}
            </dt>
            <dd className={cn('text-xl font-semibold tabular-nums', c.label.startsWith('Estimated') && stats.monthProfit < 0 && 'text-destructive')}>
              {isLoading ? '…' : formatINR(c.value)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-5">
        <Section title="Add sale or expense" description="Say it naturally, e.g. “Sold 5 kg sugar for 250 rupees”." className="lg:col-span-2">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <VoiceInput id="txn-voice" label="Speak or type" rows={2} value={voiceText} onChange={applyVoice} placeholder="Paid 800 rupees electricity bill" />
            <div role="radiogroup" aria-label="Type" className="grid grid-cols-2 gap-2">
              {(['sale', 'expense'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={type === v}
                  onClick={() => setType(v)}
                  className={cn(
                    'h-11 rounded-lg border text-sm font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    type === v
                      ? v === 'sale'
                        ? 'border-success bg-success/10 text-success'
                        : 'border-destructive bg-destructive/10 text-destructive'
                      : 'hover:bg-muted',
                  )}
                >
                  {v === 'sale' ? 'Sale (income)' : 'Expense'}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field id="txn-amount" label="Amount (₹)" required>
                <Input id="txn-amount" type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className="h-10" />
              </Field>
              <Field id="txn-date" label="Date" required>
                <Input id="txn-date" type="date" value={date} max={localDate()} onChange={(e) => setDate(e.target.value)} className="h-10" />
              </Field>
            </div>
            <Field id="txn-category" label="Category">
              <select id="txn-category" value={category} onChange={(e) => setCategory(e.target.value)} className={cn(selectClass, 'capitalize')}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="txn-desc" label="Description">
              <Input id="txn-desc" value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} className="h-10" />
            </Field>
            {formError && <ErrorBox message={formError} />}
            <Button type="submit" disabled={saving} className="h-11">
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
              Save {type === 'sale' ? 'sale' : 'expense'}
            </Button>
          </form>
        </Section>

        <Section title="Last 7 days" description={`All-time: income ${formatINR(stats.totalIncome)} · expenses ${formatINR(stats.totalExpenses)}`} className="lg:col-span-3">
          <div className="h-64 w-full" role="img" aria-label="Bar chart of daily sales and expenses for the last 7 days">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.days} margin={{ left: 0, right: 8, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={48} stroke="var(--muted-foreground)" />
                <Tooltip
                  formatter={(v) => formatINR(Number(v))}
                  contentStyle={{ borderRadius: 12, border: '1px solid var(--border)', background: 'var(--popover)', fontSize: 12 }}
                  cursor={{ fill: 'var(--muted)' }}
                />
                <Bar dataKey="Sales" fill="var(--chart-2)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Expenses" fill="var(--chart-5)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-2" aria-hidden /> Sales
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-chart-5" aria-hidden /> Expenses
            </span>
          </div>
        </Section>
      </div>

      <Section title="Transactions" description="Calculated from your saved records only.">
        {isLoading ? (
          <LoadingRows />
        ) : error ? (
          <ErrorBox message={error.message} onRetry={() => mutate()} />
        ) : !data?.length ? (
          <EmptyState icon={Receipt} title="No transactions yet" description="Add your first sale or expense above." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Type</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Category</th>
                  <th scope="col" className="py-2 pr-3 font-medium">Description</th>
                  <th scope="col" className="py-2 pr-3 text-right font-medium">Amount</th>
                  <th scope="col" className="py-2 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.map((t) => (
                  <tr key={t.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-3 whitespace-nowrap">{formatDate(t.txn_date)}</td>
                    <td className="py-2.5 pr-3">
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', t.type === 'sale' ? 'bg-success/15 text-success' : 'bg-destructive/10 text-destructive')}>
                        {t.type === 'sale' ? 'Sale' : 'Expense'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 capitalize">{t.category}</td>
                    <td className="max-w-64 truncate py-2.5 pr-3 text-muted-foreground">{t.description || '–'}</td>
                    <td className={cn('py-2.5 pr-3 text-right font-medium tabular-nums', t.type === 'expense' && 'text-destructive')}>
                      {t.type === 'expense' ? '−' : ''}
                      {formatINR(Number(t.amount))}
                    </td>
                    <td className="py-2.5 text-right">
                      <Button size="icon-sm" variant="ghost" onClick={() => remove(t.id)} aria-label={`Delete ${t.type} of ${formatINR(Number(t.amount))}`}>
                        <Trash2 className="text-destructive" aria-hidden />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <InventoryPanel />
    </>
  )
}
