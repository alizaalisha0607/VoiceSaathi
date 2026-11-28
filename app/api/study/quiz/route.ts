import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateStructured, LANGUAGE_NAMES } from '@/lib/ai'
import { requireUser } from '@/lib/api-auth'
import { demoQuiz } from '@/lib/demo-content'

const Body = z.object({
  subject: z.string().min(1).max(60),
  topic: z.string().max(120).optional().default(''),
  lang: z.enum(['en', 'hi', 'te']).default('en'),
})

const QuizSchema = z.object({
  questions: z
    .array(
      z.object({
        question: z.string(),
        options: z.array(z.string()).length(4),
        answerIndex: z.number().int().min(0).max(3),
        explanation: z.string(),
      }),
    )
    .length(5),
})

export async function POST(req: Request) {
  const { response } = await requireUser()
  if (response) return response

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid quiz request.' }, { status: 400 })
  const { subject, topic, lang } = parsed.data

  const result = await generateStructured({
    schema: QuizSchema,
    system: `You write short multiple-choice practice quizzes for Indian school students. Write in ${LANGUAGE_NAMES[lang]}. Each question has exactly 4 options and exactly one correct answer. Keep questions clear and age-appropriate. Explanations are one sentence.`,
    prompt: `Create 5 questions. Subject: ${subject}. Topic: ${topic || 'general revision'}.`,
  })

  if (result) return NextResponse.json({ questions: result.questions, mode: 'ai' })
  return NextResponse.json({ questions: demoQuiz(subject), mode: 'demo' })
}
