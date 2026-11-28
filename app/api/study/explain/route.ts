import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateStructured, LANGUAGE_NAMES } from '@/lib/ai'
import { requireUser } from '@/lib/api-auth'
import { demoAnswer } from '@/lib/demo-content'

const Body = z.object({
  subject: z.string().min(1).max(60),
  question: z.string().min(3).max(1000),
  lang: z.enum(['en', 'hi', 'te']).default('en'),
})

export async function POST(req: Request) {
  const { response } = await requireUser()
  if (response) return response

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please enter a question (at least 3 characters).' }, { status: 400 })
  const { subject, question, lang } = parsed.data

  const result = await generateStructured({
    schema: z.object({ answer: z.string() }),
    system: `You are StudySaathi, a patient teacher for Indian school students (classes 5-12). Explain in simple ${LANGUAGE_NAMES[lang]}, using short paragraphs or numbered steps, a relatable everyday Indian example, and a one-line summary at the end. Keep it under 250 words. Use plain text, no markdown headings or bold.`,
    prompt: `Subject: ${subject}\nQuestion: ${question}`,
  })

  if (result) return NextResponse.json({ answer: result.answer, mode: 'ai' })
  return NextResponse.json({ answer: demoAnswer(subject, question), mode: 'demo' })
}
