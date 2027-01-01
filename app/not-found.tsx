import Link from 'next/link'
import { getI18n } from '../lib/session.ts'

export default async function NotFound() {
  const { t } = await getI18n()
  return <main><h1>{t('পাতাটা পাওয়া গেল না', 'Page not found', 'पेज नहीं मिला')}</h1><p><Link href="/home">{t('হোমে ফিরে যাও', 'Go to home', 'होम पर जाएँ')}</Link></p></main>
}
