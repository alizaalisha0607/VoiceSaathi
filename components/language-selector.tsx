'use client'

import { Languages } from 'lucide-react'
import { LANGS, isLang } from '@/lib/i18n'
import { useLanguage } from '@/components/language-provider'
import { cn } from '@/lib/utils'

export function LanguageSelector({ className }: { className?: string }) {
  const { lang, setLang, t } = useLanguage()
  return (
    <label className={cn('relative flex items-center', className)}>
      <span className="sr-only">{t('language')}</span>
      <Languages className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" aria-hidden />
      <select
        value={lang}
        onChange={(e) => isLang(e.target.value) && setLang(e.target.value)}
        className="h-9 appearance-none rounded-lg border border-input bg-card pl-8 pr-3 text-sm font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {LANGS.map((l) => (
          <option key={l.code} value={l.code}>
            {l.native}
          </option>
        ))}
      </select>
    </label>
  )
}
