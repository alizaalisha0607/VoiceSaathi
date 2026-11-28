import type { Metadata } from 'next'
import { SevaView } from '@/components/seva/seva-view'

export const metadata: Metadata = { title: 'VoiceSeva – VoiceSaathi' }

export default async function SevaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  return <SevaView initialText={q?.slice(0, 2000) ?? ''} />
}
