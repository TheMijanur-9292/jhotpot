'use client'
import { useI18n } from './ui/language.tsx'

export default function ErrorPage({ reset }: { reset: () => void }) {
  const { t } = useI18n()
  return <main><h1>{t('কিছু একটা গোলমাল হয়েছে', 'Something went wrong', 'कुछ गड़बड़ हो गई')}</h1><p>{t('একটু পরে আবার চেষ্টা করো।', 'Please try again in a moment.', 'थोड़ी देर बाद फिर कोशिश करें।')}</p><p><button className="button primary" onClick={reset}>{t('আবার চেষ্টা', 'Try again', 'फिर कोशिश करें')}</button></p></main>
}
