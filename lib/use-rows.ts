'use client'

import useSWR from 'swr'
import { createClient } from '@/lib/supabase/client'

export type TableName =
  | 'complaints'
  | 'transactions'
  | 'inventory'
  | 'study_history'
  | 'quiz_results'
  | 'reminders'
  | 'emergency_contacts'
  | 'health_summaries'

type Order = { column: string; ascending?: boolean }

export function useRows<T>(table: TableName, order: Order[] = [{ column: 'created_at' }], limit?: number) {
  const key = ['rows', table, JSON.stringify(order), limit ?? 0]
  return useSWR<T[]>(key, async () => {
    let query = createClient().from(table).select('*')
    for (const o of order) query = query.order(o.column, { ascending: o.ascending ?? false })
    if (limit) query = query.limit(limit)
    const { data, error } = await query
    if (error) throw new Error(error.message)
    return (data ?? []) as T[]
  })
}

export function describeError(error: unknown) {
  if (error && typeof error === 'object' && 'message' in error) return String((error as { message: string }).message)
  return 'Something went wrong. Please try again.'
}
