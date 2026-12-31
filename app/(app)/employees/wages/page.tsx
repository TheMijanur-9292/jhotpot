import Link from 'next/link'
import { listEmployees } from '../../../../lib/data/employees.ts'
import { getI18n, requireStaff, titled } from '../../../../lib/session.ts'
import { Figures } from '../../../ui/parts.tsx'
import { EmployeeTabs } from '../tabs.tsx'

export const generateMetadata = titled('মজুরি', 'Wages')

export default async function Wages() {
  const { businessId } = await requireStaff('owner'), { t, money, number } = await getI18n(), rows = (await listEmployees(businessId)).filter(e => e.active || e.due !== 0)
  return (
    <>
      <EmployeeTabs current="wages" owner />
      <Figures items={[[money(rows.reduce((n, e) => n + Math.max(0, e.due), 0)), t('মোট পাওনা', 'Total owed')], [money(rows.reduce((n, e) => n + e.paid, 0)), t('দেওয়া হয়েছে', 'Paid so far')]]} />
      <ul className="list">{rows.map(e => <li key={e.id}><Link href={`/employees/${e.id}`}><span><b>{e.name}</b><br /><span className="muted">{t(`${number(e.days)} দিন, আয় ${money(e.earned)}, পেয়েছে ${money(e.paid)}`, `${e.days} days, earned ${money(e.earned)}, paid ${money(e.paid)}`)}</span></span><b className={`number ${e.due < 0 ? 'bad' : ''}`}>{money(e.due)}</b></Link></li>)}</ul>
      <p className="muted">{t('মাসিক বেতনের একদিন = বেতন ÷ ৩০। ওভারটাইমের এক ঘণ্টা = দিনের মজুরি ÷ ৮।', 'One day of a monthly salary = salary ÷ 30. One overtime hour = day wage ÷ 8.')}</p>
    </>
  )
}
