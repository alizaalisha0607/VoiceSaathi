import 'server-only'
import { generateText, Output } from 'ai'
import type { z } from 'zod'
import type { Lang } from '@/lib/i18n'

export const AI_MODEL = 'openai/gpt-5.4-mini'

export const LANGUAGE_NAMES: Record<Lang, string> = {
  en: 'English',
  hi: 'Hindi (Devanagari script)',
  te: 'Telugu (Telugu script)',
}

export async function generateStructured<T extends z.ZodType>({
  schema,
  system,
  prompt,
}: {
  schema: T
  system: string
  prompt: string
}): Promise<z.infer<T> | null> {
  try {
    const { output } = await generateText({
      model: AI_MODEL,
      system,
      prompt,
      output: Output.object({ schema }),
      abortSignal: AbortSignal.timeout(30000),
    })
    return output as z.infer<T>
  } catch (error) {
    console.error('[ai] generation failed, using demo fallback:', error instanceof Error ? error.message : error)
    return null
  }
}
