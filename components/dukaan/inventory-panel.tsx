'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Loader2, Minus, Package, Pencil, Plus, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState, ErrorBox, LoadingRows, Section, formatINR } from '@/components/app/page-header'
import { Field, confirmDelete } from '@/components/app/form-bits'
import { createClient } from '@/lib/supabase/client'
import type { InventoryItem } from '@/lib/types'
import { useRows } from '@/lib/use-rows'

type Draft = { name: string; quantity: string; unit: string; price: string }
const blank: Draft = { name: '', quantity: '', unit: 'pcs', price: '' }

function parseDraft(d: Draft) {
  const quantity = Number(d.quantity)
  const price = Number(d.price || 0)
  if (!d.name.trim()) return { error: 'Product name is required.' }
  if (!Number.isInteger(quantity) || quantity < 0) return { error: 'Quantity must be a whole number (0 or more).' }
  if (!Number.isFinite(price) || price < 0) return { error: 'Price must be 0 or more.' }
  return { value: { name: d.name.trim(), quantity, unit: d.unit.trim() || 'pcs', price } }
}

export function InventoryPanel() {
  const { data, error, isLoading, mutate } = useRows<InventoryItem>('inventory', [{ column: 'name', ascending: true }])
  const [draft, setDraft] = useState<Draft>(blank)
  const [editId, setEditId] = useState<string | null>(null)
  const [edit, setEdit] = useState<Draft>(blank)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  async function add() {
    const parsed = parseDraft(draft)
    if (parsed.error) return setFormError(parsed.error)
    setFormError(null)
    setBusy(true)
    const { error } = await createClient().from('inventory').insert(parsed.value!)
    setBusy(false)
    if (error) return setFormError(error.message)
    toast.success(`${parsed.value!.name} added to inventory`)
    setDraft(blank)
    mutate()
  }

  async function update(id: string, values: Partial<InventoryItem>) {
    const { error } = await createClient().from('inventory').update({ ...values, updated_at: new Date().toISOString() }).eq('id', id)
    if (error) {
      toast.error(error.message)
      return false
    }
    mutate()
    return true
  }

  async function saveEdit(id: string) {
    const parsed = parseDraft(edit)
    if (parsed.error) return toast.error(parsed.error)
    if (await update(id, parsed.value!)) {
      toast.success('Product updated')
      setEditId(null)
    }
  }

  async function remove(item: InventoryItem) {
    if (!confirmDelete(`product "${item.name}"`)) return
    const { error } = await createClient().from('inventory').delete().eq('id', item.id)
    if (error) return toast.error(error.message)
    toast.success('Product deleted')
    mutate()
  }

  const stockValue = (data ?? []).reduce((s, i) => s + i.quantity * Number(i.price), 0)

  return (
    <Section title="Inventory" description={data?.length ? `${data.length} products · stock value ${formatINR(stockValue)}` : 'Keep a simple list of what is in your shop.'}>
      <form
        className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault()
          void add()
        }}
      >
        <Field id="inv-name" label="Product" required>
          <Input id="inv-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} maxLength={120} className="h-10" />
        </Field>
        <Field id="inv-qty" label="Quantity" required>
          <Input id="inv-qty" type="number" min="0" step="1" value={draft.quantity} onChange={(e) => setDraft({ ...draft, quantity: e.target.value })} className="h-10" />
        </Field>
        <Field id="inv-unit" label="Unit">
          <Input id="inv-unit" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} maxLength={20} className="h-10" />
        </Field>
        <Field id="inv-price" label="Price (₹)">
          <Input id="inv-price" type="number" min="0" step="0.01" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} className="h-10" />
        </Field>
        <Button type="submit" disabled={busy} className="h-10">
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Plus aria-hidden />} Add
        </Button>
      </form>
      {formError && <ErrorBox message={formError} />}

      {isLoading ? (
        <LoadingRows />
      ) : error ? (
        <ErrorBox message={error.message} onRetry={() => mutate()} />
      ) : !data?.length ? (
        <EmptyState icon={Package} title="No products yet" description="Add products to track stock levels." />
      ) : (
        <ul className="grid gap-2 md:grid-cols-2">
          {data.map((item) =>
            editId === item.id ? (
              <li key={item.id} className="grid grid-cols-2 gap-2 rounded-xl border border-accent p-3">
                <Input aria-label="Product name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} className="col-span-2 h-9" />
                <Input aria-label="Quantity" type="number" min="0" value={edit.quantity} onChange={(e) => setEdit({ ...edit, quantity: e.target.value })} className="h-9" />
                <Input aria-label="Unit" value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })} className="h-9" />
                <Input aria-label="Price" type="number" min="0" step="0.01" value={edit.price} onChange={(e) => setEdit({ ...edit, price: e.target.value })} className="h-9" />
                <div className="flex justify-end gap-1">
                  <Button size="sm" onClick={() => saveEdit(item.id)}>
                    <Check aria-hidden /> Save
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditId(null)} aria-label="Cancel edit">
                    <X aria-hidden />
                  </Button>
                </div>
              </li>
            ) : (
              <li key={item.id} className="flex items-center gap-3 rounded-xl border p-3">
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatINR(Number(item.price))} / {item.unit}
                    {item.quantity <= 5 && <span className="ml-2 font-semibold text-destructive">Low stock</span>}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button size="icon-sm" variant="outline" disabled={item.quantity === 0} onClick={() => update(item.id, { quantity: item.quantity - 1 })} aria-label={`Decrease ${item.name}`}>
                    <Minus aria-hidden />
                  </Button>
                  <span className="w-14 text-center text-sm font-semibold tabular-nums" aria-label={`${item.quantity} ${item.unit}`}>
                    {item.quantity} {item.unit}
                  </span>
                  <Button size="icon-sm" variant="outline" onClick={() => update(item.id, { quantity: item.quantity + 1 })} aria-label={`Increase ${item.name}`}>
                    <Plus aria-hidden />
                  </Button>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Edit ${item.name}`}
                  onClick={() => {
                    setEditId(item.id)
                    setEdit({ name: item.name, quantity: String(item.quantity), unit: item.unit, price: String(item.price) })
                  }}
                >
                  <Pencil aria-hidden />
                </Button>
                <Button size="icon-sm" variant="ghost" aria-label={`Delete ${item.name}`} onClick={() => remove(item)}>
                  <Trash2 className="text-destructive" aria-hidden />
                </Button>
              </li>
            ),
          )}
        </ul>
      )}
    </Section>
  )
}
