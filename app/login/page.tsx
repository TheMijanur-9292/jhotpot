import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentSession, getI18n } from '../../lib/session.ts'
import { logInAction } from '../account-actions.ts'
import { Enter } from '../ui/enter.tsx'
import { Form } from '../ui/forms.tsx'

export const generateMetadata = async (): Promise<Metadata> => ({ title: (await getI18n()).t('লগইন', 'Log in') })

export default async function LogIn() {
  if (await currentSession()) redirect('/home')
  const { t } = await getI18n()
  return (
    <Enter>
      <h1>{t('লগইন', 'Log in')}</h1>
      <Form action={logInAction} submit={t('লগইন করো', 'Log in')} fields={[
        { name: 'email', label: t('ইমেল', 'Email'), type: 'email', autoComplete: 'username', required: true },
        { name: 'password', label: t('পাসওয়ার্ড', 'Password'), type: 'password', autoComplete: 'current-password', required: true },
      ]} />
      <p>{t('অ্যাকাউন্ট নেই?', 'No account?')} <Link href="/signup">{t('নতুন ব্যবসা খোলো', 'Start your business')}</Link></p>
      <p className="muted">{t('কর্মচারী পাসওয়ার্ড ভুলে গেলে মালিকের কাছে নতুন লিঙ্ক চাও।', 'Employees who forget the password can ask the owner for a new link.')}</p>
    </Enter>
  )
}
