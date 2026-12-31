import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { TRIAL_DAYS } from '../../lib/plans.ts'
import { currentSession, getI18n } from '../../lib/session.ts'
import { signUpAction } from '../account-actions.ts'
import { Enter } from '../ui/enter.tsx'
import { Form } from '../ui/forms.tsx'

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getI18n()).t('নতুন ব্যবসা', 'Start your business') })

export default async function SignUp() {
  if (await currentSession()) redirect('/home')
  const { t, number } = await getI18n()
  return (
    <Enter>
      <h1>{t('নতুন ব্যবসা খোলো', 'Start your business')}</h1>
      <p>{t(`প্রথম ${number(TRIAL_DAYS)} দিন সবকিছু ফ্রি। কার্ড লাগবে না।`, `Everything is free for ${TRIAL_DAYS} days. No card needed.`)}</p>
      <Form action={signUpAction} submit={t('শুরু করো', 'Start')} fields={[
        { name: 'business', label: t('ব্যবসার নাম', 'Business name'), autoComplete: 'organization', required: true },
        { name: 'name', label: t('তোমার নাম', 'Your name'), autoComplete: 'name', required: true },
        { name: 'email', label: t('ইমেল', 'Email'), type: 'email', autoComplete: 'username', required: true },
        { name: 'password', label: t('পাসওয়ার্ড', 'Password'), type: 'password', autoComplete: 'new-password', required: true, minLength: 10, hint: t('অন্তত ১০ অক্ষর', 'At least 10 characters') },
      ]} />
      <p>{t('অ্যাকাউন্ট আছে?', 'Have an account?')} <Link href="/login">{t('লগইন করো', 'Log in')}</Link></p>
    </Enter>
  )
}
