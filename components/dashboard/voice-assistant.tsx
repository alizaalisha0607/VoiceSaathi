'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MicButton } from '@/components/voice/voice-input'
import { useLanguage } from '@/components/language-provider'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { speechLang } from '@/lib/i18n'
import { detectModule } from '@/lib/intent'
import { MODULES, type ModuleId, getModule } from '@/lib/modules'
import { cn } from '@/lib/utils'

const EXAMPLES = [
  'Sold 10 kg rice for 600 rupees',
  'No water supply in our street since 3 days',
  'Remind me to take BP tablet at 8 am',
  'What is photosynthesis?',
  'Fever and headache since yesterday',
]

export function VoiceAssistant() {
  const router = useRouter()
  const { lang, t } = useLanguage()
  const [text, setText] = useState('')
  const [override, setOverride] = useState<ModuleId | null>(null)
  const [error, setError] = useState<string | null>(null)

  const onFinal = useCallback((heard: string) => {
    setText((prev) => (prev ? `${prev.trimEnd()} ${heard}` : heard))
    setOverride(null)
  }, [])
  const speech = useSpeechRecognition({ lang: speechLang(lang), onFinal })

  const detected = text.trim() ? detectModule(text) : null
  const target = override ?? detected

  function go() {
    if (!text.trim()) return setError('Please speak or type what you need first.')
    if (!target) return setError('Please choose which service this is for.')
    setError(null)
    router.push(`${getModule(target).href}?q=${encodeURIComponent(text.trim())}`)
  }

  return (
    <section
      aria-labelledby="assistant-heading"
      className="relative overflow-hidden rounded-3xl bg-sidebar p-5 text-sidebar-foreground md:p-8"
    >
      <div aria-hidden className="absolute -right-24 -top-24 size-72 rounded-full bg-sidebar-primary/25 blur-3xl" />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-start">
        <div className="flex flex-col items-center gap-3 md:w-40">
          <MicButton
            size="lg"
            listening={speech.listening}
            supported={speech.supported}
            onStart={() => {
              setError(null)
              speech.start()
            }}
            onStop={speech.stop}
            label={t('tapToSpeak')}
          />
          <p className="text-center text-sm font-medium text-white" aria-live="polite">
            {speech.listening ? t('listening') : speech.supported ? t('tapToSpeak') : 'Voice not supported'}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="assistant-heading" className="text-xl font-semibold text-white">
              Voice assistant
            </h2>
            <p className="text-sm text-sidebar-foreground/80">
              {speech.supported
                ? 'Speak, then check the text below. Edit anything before continuing.'
                : 'Voice input is not available in this browser (try Chrome or Edge). You can type instead.'}
            </p>
          </div>

          <label htmlFor="assistant-text" className="sr-only">
            What do you need?
          </label>
          <Textarea
            id="assistant-text"
            value={speech.listening && speech.interim ? `${text} ${speech.interim}`.trim() : text}
            onChange={(e) => {
              setText(e.target.value)
              setOverride(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                if (e.nativeEvent.isComposing || e.keyCode === 229) return
                e.preventDefault()
                go()
              }
            }}
            rows={3}
            placeholder="e.g. Sold 10 kg rice for 600 rupees"
            className="border-white/15 bg-white/95 text-base text-foreground"
          />

          {(speech.error || error) && (
            <p role="alert" className="rounded-lg bg-destructive/90 px-3 py-2 text-sm text-white">
              {speech.error || error}
            </p>
          )}

          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-sidebar-foreground/70">
              {detected && !override ? 'Detected service – change if needed' : 'Send to'}
            </p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Target service">
              {MODULES.map((m) => {
                const selected = target === m.id
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setOverride(m.id)}
                    className={cn(
                      'flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
                      selected
                        ? 'border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground'
                        : 'border-white/20 text-white hover:bg-white/10',
                    )}
                  >
                    <m.icon className="size-4" aria-hidden />
                    {t(m.nameKey)}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLES.slice(0, 3).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setText(ex)
                    setOverride(null)
                    setError(null)
                  }}
                  className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-sidebar-foreground hover:bg-white/20"
                >
                  {ex}
                </button>
              ))}
            </div>
            <Button
              type="button"
              onClick={go}
              className="h-11 bg-sidebar-primary px-5 text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
            >
              {t('submit')}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
