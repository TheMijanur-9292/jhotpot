import { listMembers } from '../../../lib/accounts.ts'
import { listEmployees } from '../../../lib/data/employees.ts'
import { ROLES } from '../../../lib/i18n.ts'
import { canUseStaff, planDetails } from '../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { ActionButton, Form } from '../../ui/forms.tsx'
import { Locked } from '../../ui/parts.tsx'
import { joinLinkAction, removeMemberAction, resetLinkAction } from '../actions.ts'

export const generateMetadata = titled('টিমের লগইন', 'Team logins')

export default async function Team() {
  const { businessId, plan } = await requireRole('owner'), i = await getI18n(), { t } = i
  const [members, employees] = await Promise.all([listMembers(businessId), listEmployees(businessId)])
  return (
    <>
      <h1>{t('টিমের লগইন', 'Team logins')}</h1>
      <p>{t('ম্যানেজার কোটেশন, ডিউটি আর হাজিরা সামলায়, মজুরি বা লাভ দেখে না। কর্মচারী শুধু নিজের ডিউটি, হাজিরা আর পাওনা দেখে।', 'A manager handles quotations, duties and attendance, without wages or profit. An employee sees only their own duties, attendance and pay.')}</p>
      {canUseStaff(plan) ? <section className="panel"><h2>{t('নতুন লগইনের লিঙ্ক', 'Link for a new login')}</h2><Form inline action={joinLinkAction} submit={t('লিঙ্ক বানাও', 'Make link')} fields={[{ name: 'who', label: t('কার জন্য', 'For whom'), value: 'manager', options: { manager: t('ম্যানেজার', 'Manager'), ...Object.fromEntries(employees.filter(e => e.active).map(e => [e.id, e.name])) } }]} /></section>
        : <Locked i={i} title={t('টিমের লগইন', 'Team logins')} plan={planDetails(i).business.name} />}
      <ul className="list">{members.map(m => <li key={m.userId}><div><span><b>{m.name}</b><br /><span className="muted">{i.label(ROLES, m.role)}, {m.email}</span></span>{m.role !== 'owner' && <span className="row"><ActionButton label={t('পাসওয়ার্ড লিঙ্ক', 'Password link')} action={resetLinkAction.bind(null, m.userId)} /><ActionButton className="button danger" label={t('লগইন বন্ধ', 'Remove login')} confirm={t('এই লগইন এখনই বন্ধ হবে।', 'This login ends now.')} action={removeMemberAction.bind(null, m.userId)} /></span>}</div></li>)}</ul>
    </>
  )
}
