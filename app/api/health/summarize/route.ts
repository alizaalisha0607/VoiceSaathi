import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateStructured, LANGUAGE_NAMES } from '@/lib/ai'
import { requireUser } from '@/lib/api-auth'
import { ruleBasedHealthSummary } from '@/lib/demo-content'

const Body = z.object({
  text: z.string().min(5).max(3000),
  lang: z.enum(['en', 'hi', 'te']).default('en'),
})

const SummarySchema = z.object({
  symptoms: z.array(z.string()).describe('Short symptom names, in English, as reported by the patient'),
  duration: z.string().nullable().describe('How long symptoms have lasted, or null if not mentioned'),
  severity: z.enum(['mild', 'moderate', 'severe']).nullable(),
  notes: z.string().nullable().describe('Other relevant facts the patient mentioned (medicines taken, triggers, history)'),
  summary: z.string().describe('A neutral, factual 3-6 line summary for a doctor'),
})

export async function POST(req: Request) {
  const { response } = await requireUser()
  if (response) return response

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please describe your symptoms (at least 5 characters).' }, { status: 400 })
  const { text, lang } = parsed.data

  const result = await generateStructured({
    schema: SummarySchema,
    system: `You convert a patient's own words (which may be in ${LANGUAGE_NAMES[lang]} or mixed languages) into a structured, factual symptom summary in English for a doctor. STRICT RULES: Never diagnose, never name possible diseases or conditions, never suggest or name medicines or treatments, never give medical advice. Only restate what the patient reported. If something is not mentioned, return null.`,
    prompt: text,
  })

  if (result) return NextResponse.json({ ...result, mode: 'ai' })
  return NextResponse.json({ ...ruleBasedHealthSummary(text), mode: 'demo' })
}
