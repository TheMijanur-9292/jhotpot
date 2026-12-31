import type { Metadata } from 'next'
import { readLink } from '../../../lib/accounts.ts'
import { getI18n } from '../../../lib/session.ts'
import { resetAction } from '../../account-actions.ts'
import { Enter } from '../../ui/enter.tsx'
import { Form } from '../../ui/forms.tsx'

export const metadata: Metadata = { robots: { index: false }, referrer: 'no-referrer' }

export default async function Reset({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, link = await readLink(token, 'reset'), { t } = await getI18n()
  if (!link) return <Enter><h1>{t('লিঙ্কটা আর কাজ করছে না', 'This link no longer works')}</h1><p>{t('নতুন লিঙ্ক চাও।', 'Ask for a new one.')}</p></Enter>
  return (
    <Enter>
      <h1>{t('নতুন পাসওয়ার্ড দাও', 'Choose a new password')}</h1><p>{link.name}, {link.business}</p>
      <Form action={resetAction.bind(null, token)} submit={t('সেভ করো', 'Save')} fields={[{ name: 'password', label: t('নতুন পাসওয়ার্ড', 'New password'), type: 'password', autoComplete: 'new-password', required: true, minLength: 10, hint: t('অন্তত ১০ অক্ষর', 'At least 10 characters') }]} />
    </Enter>
  )
}
