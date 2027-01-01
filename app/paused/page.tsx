import { redirect } from 'next/navigation'
import { canUseStaff } from '../../lib/plans.ts'
import { currentSession, getI18n } from '../../lib/session.ts'
import { logOutAction } from '../account-actions.ts'
import { Enter } from '../ui/enter.tsx'

export default async function Paused() {
  const session = await currentSession(), { t } = await getI18n()
  if (!session) redirect('/login')
  if (session.role === 'owner' || canUseStaff(session.plan)) redirect('/home')
  return <Enter><h1>{t('টিমের লগইন এখন বন্ধ', 'Team logins are paused', 'टीम के लॉगिन अभी बंद हैं')}</h1><p>{t(`${session.businessName}-এর প্ল্যান শেষ হয়েছে। মালিক প্ল্যান চালু করলে আবার ঢুকতে পারবে।`, `The plan of ${session.businessName} has ended. You can get in again once the owner renews it.`, `${session.businessName} का प्लान ख़त्म हो गया है। मालिक के प्लान चालू करते ही आप फिर से लॉगिन कर सकेंगे।`)}</p><form action={logOutAction}><button className="button">{t('লগআউট', 'Log out', 'लॉगआउट')}</button></form></Enter>
}
