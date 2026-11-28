'use client'

import { useCallback } from 'react'
import { Mic, MicOff, Square } from 'lucide-react'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useLanguage } from '@/components/language-provider'
import { useSpeechRecognition } from '@/hooks/use-speech-recognition'
import { speechLang } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function MicButton({
  listening,
  supported,
  onStart,
  onStop,
  size = 'md',
  label,
}: {
  listening: boolean
  supported: boolean
  onStart: () => void
  onStop: () => void
  size?: 'md' | 'lg'
  label: string
}) {
  const dims = size === 'lg' ? 'size-20' : 'size-11'
  const icon = size === 'lg' ? 'size-8' : 'size-5'
  return (
    <button
      type="button"
      onClick={listening ? onStop : onStart}
      aria-pressed={listening}
      aria-label={listening ? 'Stop listening' : label}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full text-accent-foreground shadow-md transition-colors outline-none focus-visible:ring-4 focus-visible:ring-ring/50',
        dims,
        listening ? 'bg-destructive' : 'bg-accent hover:bg-accent/90',
        !supported && 'bg-muted-foreground/60 hover:bg-muted-foreground/70',
      )}
    >
      {listening && (
        <span aria-hidden className="vs-listening-ring absolute inset-0 rounded-full bg-destructive" />
      )}
      <span className="relative">
        {listening ? (
          <Square className={icon} fill="currentColor" />
        ) : supported ? (
          <Mic className={icon} />
        ) : (
          <MicOff className={icon} />
        )}
      </span>
    </button>
  )
}

export function VoiceInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  required,
  hint,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  required?: boolean
  hint?: string
}) {
  const { lang, t } = useLanguage()
  const handleFinal = useCallback(
    (text: string) => onChange(value ? `${value.trimEnd()} ${text}` : text),
    [onChange, value],
  )
  const { supported, listening, interim, error, start, stop } = useSpeechRecognition({
    lang: speechLang(lang),
    onFinal: handleFinal,
  })

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      <div className="flex items-start gap-3">
        <div className="flex flex-1 flex-col gap-1.5">
          <Textarea
            id={id}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            rows={rows}
            required={required}
            aria-describedby={`${id}-status`}
            className="text-base"
          />
          <p id={`${id}-status`} className="text-xs text-muted-foreground" aria-live="polite">
            {listening ? (
              <span className="font-medium text-destructive">
                {t('listening')} {interim && <span className="text-foreground">“{interim}”</span>}
              </span>
            ) : error ? (
              <span className="text-destructive">{error}</span>
            ) : !supported ? (
              'Voice input is not available in this browser. You can type instead.'
            ) : (
              hint ?? 'Tap the mic to speak. You can edit the text before saving.'
            )}
          </p>
        </div>
        <MicButton
          listening={listening}
          supported={supported}
          onStart={start}
          onStop={stop}
          label={t('tapToSpeak')}
        />
      </div>
    </div>
  )
}
