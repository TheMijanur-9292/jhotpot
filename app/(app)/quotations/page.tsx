import Link from 'next/link'
import { listQuotations } from '../../../lib/data/quotations.ts'
import { STATUSES } from '../../../lib/i18n.ts'
import { oneOf, toAsciiDigits } from '../../../lib/input.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { Icon } from '../../ui/icons.tsx'
import { QuotationList } from '../../ui/parts.tsx'

export const generateMetadata = titled('কোটেশন', 'Quotations', 'कोटेशन')

export default async function Quotations({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { businessId } = await requireRole('owner', 'manager'), i = await getI18n(), { t } = i, params = await searchParams
  const search = String(params.q ?? '').trim().slice(0, 100), status = oneOf(STATUSES, String(params.status ?? ''))
  const rows = await listQuotations(businessId, toAsciiDigits(search), status)
  const href = (s: string | null) => '/quotations?' + new URLSearchParams({ ...(search && { q: search }), ...(s && { status: s }) })
  return (
    <>
      <div className="row between"><h1>{t('কোটেশন', 'Quotations', 'कोटेशन')}</h1><Link className="button primary" href="/quotations/new"><Icon name="plus" />{t('নতুন', 'New', 'नया')}</Link></div>
      <form>{status && <input type="hidden" name="status" value={status} />}<input type="search" name="q" key={search} defaultValue={search} placeholder={t('নাম, জায়গা বা নম্বর খোঁজো', 'Search name, place or number', 'नाम, जगह या नंबर खोजें')} aria-label={t('কোটেশন খোঁজো', 'Search quotations', 'कोटेशन खोजें')} /></form>
      <nav className="chips" aria-label={t('অবস্থা', 'Status', 'स्थिति')}>{[null, ...Object.keys(STATUSES)].map(s => <Link key={s} href={href(s)} aria-current={s === status ? 'true' : undefined}>{s ? i.label(STATUSES, s) : t('সব', 'All', 'सभी')}</Link>)}</nav>
      <QuotationList i={i} rows={rows} empty={search || status ? t('কিছু পাওয়া যায়নি।', 'Nothing found.', 'कुछ नहीं मिला।') : t('এখনও কোনো কোটেশন নেই।', 'No quotations yet.', 'अभी कोई कोटेशन नहीं है।')} />
    </>
  )
}
