import type { Metadata } from 'next'
import { ElderView } from '@/components/elder/elder-view'

export const metadata: Metadata = { title: 'ElderSaathi – VoiceSaathi' }

export default async function ElderPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  return <ElderView initialText={q?.slice(0, 200) ?? ''} />
}
