import type { Metadata } from 'next'
import { StudyView } from '@/components/study/study-view'

export const metadata: Metadata = { title: 'StudySaathi – VoiceSaathi' }

export default async function StudyPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  return <StudyView initialText={q?.slice(0, 1000) ?? ''} />
}
