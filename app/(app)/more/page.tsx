import Link from 'next/link'
import { appLinks } from '../../../lib/links.ts'
import { getI18n, requireRole } from '../../../lib/session.ts'
import { Icon } from '../../ui/icons.tsx'

export default async function More() {
  const { role } = await requireRole('owner', 'manager'), i = await getI18n()
  return <><h1>{i.t('আরও', 'More', 'और')}</h1><ul className="list">{appLinks(role, i).slice(3).map(l => <li key={l.href}><Link href={l.href}><b className="row"><Icon name={l.icon} />{l.label}</b></Link></li>)}</ul></>
}
