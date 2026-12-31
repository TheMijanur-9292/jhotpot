'use client'
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { i18n, type I18n, type Lang } from '../../lib/i18n.ts'

const Context = createContext<I18n>(i18n('bn'))
export const useI18n = () => useContext(Context)

export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <Context value={useMemo(() => i18n(lang), [lang])}>{children}</Context>
}
