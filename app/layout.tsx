import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@fontsource/hind-siliguri/bengali-400.css'
import '@fontsource/hind-siliguri/bengali-600.css'
import '@fontsource/hind-siliguri/latin-400.css'
import '@fontsource/hind-siliguri/latin-600.css'
import '@fontsource/anek-bangla/bengali-700.css'
import '@fontsource/anek-bangla/latin-700.css'
import '@fontsource/hind/devanagari-400.css'
import '@fontsource/hind/devanagari-600.css'
import '@fontsource/anek-devanagari/devanagari-700.css'
import { getI18n } from '../lib/session.ts'
import './globals.css'
import { LanguageProvider } from './ui/language.tsx'

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n(), name = t('ঝটপট', 'Jhotpot', 'झटपट')
  return {
    metadataBase: process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined,
    title: { default: name, template: `%s, ${name}` },
    description: t('ক্যাটারিং ব্যবসার কোটেশন, কাস্টমার আর কর্মচারী এক জায়গায়।', 'Quotations, customers and employees of a catering business in one place.', 'कैटरिंग व्यवसाय के कोटेशन, ग्राहक और कर्मचारी एक ही जगह।'),
  }
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { lang } = await getI18n()
  return <html lang={lang}><body><LanguageProvider lang={lang}>{children}</LanguageProvider></body></html>
}
