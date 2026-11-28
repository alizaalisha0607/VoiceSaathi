import type { Metadata } from 'next'
import { DukaanView } from '@/components/dukaan/dukaan-view'

export const metadata: Metadata = { title: 'DukaanVoice – VoiceSaathi' }

export default async function DukaanPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  return <DukaanView initialText={q?.slice(0, 500) ?? ''} />
}
