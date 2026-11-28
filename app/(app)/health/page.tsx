import type { Metadata } from 'next'
import { HealthView } from '@/components/health/health-view'

export const metadata: Metadata = { title: 'HealthBol – VoiceSaathi' }

export default async function HealthPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  return <HealthView initialText={q?.slice(0, 3000) ?? ''} />
}
