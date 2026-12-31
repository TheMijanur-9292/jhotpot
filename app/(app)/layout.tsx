import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { getI18n, requireRole } from '../../lib/session.ts'
import { logOutAction } from '../account-actions.ts'
import { LanguageButton } from '../ui/language-button.tsx'
import { Nav } from '../ui/nav.tsx'

export const metadata: Metadata = { robots: { index: false } }

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireRole('owner', 'manager', 'employee'), i = await getI18n()
  return (
    <>
      <header className="top">
        <Link className="brand" href="/home">{i.t('ঝটপট', 'Jhotpot')}</Link><span>{session.businessName}</span>
        {session.isAdmin && <Link className="button" href="/admin">SaaS</Link>}
        <LanguageButton i={i} /><form action={logOutAction}><button className="button">{i.t('লগআউট', 'Log out')}</button></form>
      </header>
      <div className={session.role === 'employee' ? undefined : 'shell'}><Nav role={session.role} /><main>{children}</main></div>
    </>
  )
}
