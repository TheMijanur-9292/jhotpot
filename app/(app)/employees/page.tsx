import Link from 'next/link'
import { listEmployees } from '../../../lib/data/employees.ts'
import { JOBS } from '../../../lib/i18n.ts'
import { canUseStaff, planDetails } from '../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { Locked } from '../../ui/parts.tsx'
import { EmployeeTabs } from './tabs.tsx'

export const generateMetadata = titled('কর্মচারী', 'Employees', 'कर्मचारी')

export default async function Employees() {
  const { businessId, role, plan } = await requireRole('owner', 'manager'), i = await getI18n(), { t } = i
  if (!canUseStaff(plan)) return <><h1>{t('কর্মচারী', 'Employees', 'कर्मचारी')}</h1><Locked i={i} title={t('কর্মচারী, হাজিরা ও মজুরি', 'Employees, attendance and wages', 'कर्मचारी, हाज़िरी और मज़दूरी')} plan={planDetails(i).business.name} /></>
  const employees = await listEmployees(businessId)
  return (
    <>
      <EmployeeTabs current="list" owner={role === 'owner'} />
      {employees.length ? <ul className="list">{employees.map(e => <li key={e.id}><Link href={`/employees/${e.id}`}><span><b>{e.name}</b><br /><span className="muted">{[i.label(JOBS, e.job), e.phone].filter(Boolean).join(', ')}</span></span>
        <span className="end muted">{!e.active ? t('কাজ ছেড়েছে', 'Left', 'काम छोड़ दिया') : e.next_day ? <>{t('পরের ডিউটি', 'Next duty', 'अगली ड्यूटी')}<br />{i.date(e.next_day)}</> : t('ডিউটি নেই', 'No duty', 'कोई ड्यूटी नहीं')}</span></Link></li>)}</ul>
        : <p className="muted">{t('এখনও কোনো কর্মচারী নেই।', 'No employees yet.', 'अभी कोई कर्मचारी नहीं है।')}</p>}
    </>
  )
}
