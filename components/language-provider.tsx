'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { type DictKey, type Lang, translate } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'

type LanguageContextValue = {
  lang: Lang
  setLang: (lang: Lang) => void
  t: (key: DictKey) => string
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({
  initialLang,
  userId,
  children,
}: {
  initialLang: Lang
  userId?: string
  children: React.ReactNode
}) {
  const [lang, setLangState] = useState<Lang>(initialLang)

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next)
      document.cookie = `vs_lang=${next}; path=/; max-age=31536000; samesite=lax`
      document.documentElement.lang = next
      if (userId) {
        void createClient()
          .from('profiles')
          .update({ preferred_language: next, updated_at: new Date().toISOString() })
          .eq('id', userId)
      }
    },
    [userId],
  )

  const value = useMemo(
    () => ({ lang, setLang, t: (key: DictKey) => translate(lang, key) }),
    [lang, setLang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used inside LanguageProvider')
  return ctx
}
