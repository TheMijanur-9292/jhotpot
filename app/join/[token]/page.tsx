import type { Metadata } from 'next'
import { readLink } from '../../../lib/accounts.ts'
import { ROLES } from '../../../lib/i18n.ts'
import { getI18n } from '../../../lib/session.ts'
import { joinAction } from '../../account-actions.ts'
import { Enter } from '../../ui/enter.tsx'
import { Form } from '../../ui/forms.tsx'

export const metadata: Metadata = { robots: { index: false }, referrer: 'no-referrer' }

export default async function Join({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, link = await readLink(token, 'join'), { t, label } = await getI18n()
  if (!link) return <Enter><h1>{t('লিঙ্কটা আর কাজ করছে না', 'This link no longer works', 'यह लिंक अब काम नहीं करता')}</h1><p>{t('মালিকের কাছে নতুন লিঙ্ক চাও।', 'Ask the owner for a new one.', 'मालिक से नया लिंक माँगें।')}</p></Enter>
  return (
    <Enter>
      <h1>{link.business}</h1>
      <p>{t(`${label(ROLES, link.role!)} হিসেবে যোগ দাও। নিজের লগইন বানিয়ে নাও।`, `Join as ${label(ROLES, link.role!).toLowerCase()}. Create your own login.`, `${label(ROLES, link.role!)} के रूप में जुड़ें। अपना लॉगिन बनाएँ।`)}</p>
      <Form action={joinAction.bind(null, token)} submit={t('যোগ দাও', 'Join', 'जुड़ें')} fields={[
        { name: 'name', label: t('তোমার নাম', 'Your name', 'आपका नाम'), value: link.name ?? '', autoComplete: 'name', required: true },
        { name: 'email', label: t('ইমেল', 'Email', 'ईमेल'), type: 'email', autoComplete: 'username', required: true },
        { name: 'password', label: t('পাসওয়ার্ড', 'Password', 'पासवर्ड'), type: 'password', autoComplete: 'new-password', required: true, minLength: 10, hint: t('অন্তত ১০ অক্ষর', 'At least 10 characters', 'कम से कम 10 अक्षर') },
      ]} />
    </Enter>
  )
}
