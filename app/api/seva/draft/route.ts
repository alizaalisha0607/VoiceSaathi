import { NextResponse } from 'next/server'
import { z } from 'zod'
import { generateStructured } from '@/lib/ai'
import { requireUser } from '@/lib/api-auth'
import { COMPLAINT_CATEGORY_LABEL, templateComplaintDraft } from '@/lib/demo-content'

const Body = z.object({
  category: z.enum(['water', 'electricity', 'roads', 'sanitation', 'streetlights', 'other']),
  title: z.string().min(3).max(200),
  description: z.string().min(5).max(5000),
  location: z.string().min(2).max(300),
  name: z.string().max(120).nullish(),
})

export async function POST(req: Request) {
  const { response } = await requireUser()
  if (response) return response

  const parsed = Body.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Please fill in title, description and location.' }, { status: 400 })
  const input = parsed.data

  const result = await generateStructured({
    schema: z.object({ letter: z.string() }),
    system:
      'You write polite, formal civic complaint letters in English for Indian citizens addressed to "The Concerned Officer" of the relevant municipal/utility department. The user may describe the problem in Hindi, Telugu or English; translate faithfully. Do not invent facts, reference numbers, officer names or deadlines. Use placeholders [Your name] and [Your phone number] where personal details are missing. Plain text only.',
    prompt: `Category: ${COMPLAINT_CATEGORY_LABEL[input.category]}\nTitle: ${input.title}\nLocation: ${input.location}\nCitizen name: ${input.name || 'unknown'}\nProblem description: ${input.description}`,
  })

  if (result) return NextResponse.json({ draft: result.letter, mode: 'ai' })
  return NextResponse.json({ draft: templateComplaintDraft(input), mode: 'demo' })
}
