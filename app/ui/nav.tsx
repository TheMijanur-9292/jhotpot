'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Role } from '../../lib/accounts.ts'
import { appLinks } from '../../lib/links.ts'
import { Icon } from './icons.tsx'
import { useI18n } from './language.tsx'

export function Nav({ role }: { role: Role }) {
  const path = usePathname(), i = useI18n(), links = appLinks(role, i)
  const current = (href: string) => path === href || path.startsWith(href + '/')
  const main = links.slice(0, 3), rest = links.slice(3)
  if (!rest.length) return null
  return (
    <nav className="nav" aria-label={i.t('প্রধান মেনু', 'Main menu', 'मुख्य मेनू')}>
      {links.map((l, n) => <Link key={l.href} href={l.href} className={n > 2 ? 'wide' : n === 2 ? 'after' : undefined} aria-current={current(l.href) ? 'page' : undefined}><Icon name={l.icon} />{l.label}</Link>)}
      <Link href="/quotations/new" className="narrow plus" aria-label={i.t('নতুন কোটেশন', 'New quotation', 'नया कोटेशन')}><Icon name="plus" /></Link>
      <Link href="/more" className="narrow last" aria-current={path === '/more' || !main.some(l => current(l.href)) ? 'page' : undefined}><Icon name="more" />{i.t('আরও', 'More', 'और')}</Link>
    </nav>
  )
}
