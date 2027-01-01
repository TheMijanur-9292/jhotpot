import Link from 'next/link'
import { getI18n } from '../../../lib/session.ts'
import { Icon } from '../../ui/icons.tsx'

export async function EmployeeTabs({ current, owner }: { current: 'list' | 'attendance' | 'wages'; owner: boolean }) {
  const { t } = await getI18n()
  const tabs = [['list', '/employees', t('তালিকা', 'List', 'सूची')], ['attendance', '/employees/attendance', t('হাজিরা', 'Attendance', 'हाज़िरी')], ...(owner ? [['wages', '/employees/wages', t('মজুরি', 'Wages', 'मज़दूरी')]] : [])]
  return <><div className="row between"><h1>{t('কর্মচারী', 'Employees', 'कर्मचारी')}</h1>{owner && <Link className="button primary" href="/employees/new"><Icon name="plus" />{t('নতুন', 'New', 'नया')}</Link>}</div>
    <nav className="chips">{tabs.map(([key, href, label]) => <Link key={key} href={href} aria-current={key === current ? 'true' : undefined}>{label}</Link>)}</nav></>
}
