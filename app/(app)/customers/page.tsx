import Link from 'next/link'
import { listCustomers } from '../../../lib/data/customers.ts'
import { toAsciiDigits } from '../../../lib/input.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { Icon } from '../../ui/icons.tsx'

export const generateMetadata = titled('কাস্টমার', 'Customers')

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const { businessId } = await requireRole('owner', 'manager'), { t, money } = await getI18n()
  const search = String((await searchParams).q ?? '').trim().slice(0, 100), customers = await listCustomers(businessId, toAsciiDigits(search))
  return (
    <>
      <div className="row between"><h1>{t('কাস্টমার', 'Customers')}</h1><Link className="button primary" href="/customers/new"><Icon name="plus" />{t('নতুন', 'New')}</Link></div>
      <form><input type="search" name="q" key={search} defaultValue={search} placeholder={t('নাম, ফোন বা এলাকা খোঁজো', 'Search name, phone or area')} aria-label={t('কাস্টমার খোঁজো', 'Search customers')} /></form>
      {customers.length ? <ul className="list">{customers.map(c => (
        <li key={c.id}><Link href={`/customers/${c.id}`}><span><b>{c.name}</b><br /><span className="muted">{[c.phone, c.address].filter(Boolean).join(', ')}</span></span>
          <span className="end">{c.due > 0 ? <><span className="number bad">{money(c.due)}</span><br /><span className="muted">{t('বাকি', 'due')}</span></> : <span className="muted">{t('বাকি নেই', 'Nothing due')}</span>}</span></Link></li>
      ))}</ul> : <p className="muted">{search ? t('কাউকে পাওয়া যায়নি।', 'Nobody found.') : t('এখনও কোনো কাস্টমার নেই।', 'No customers yet.')}</p>}
    </>
  )
}
