'use client'
import { useTransition } from 'react'
import { LANGUAGES } from '../../lib/i18n.ts'
import { setLanguageAction } from '../account-actions.ts'
import { useI18n } from './language.tsx'

export function LanguageSelect() {
  const { lang } = useI18n(), [busy, start] = useTransition()
  return (
    <select className="language" key={lang} defaultValue={lang} disabled={busy} aria-label="Language" onChange={e => { const next = e.target.value; start(() => setLanguageAction(next)) }}>
      {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
    </select>
  )
}
