import Link from 'next/link'
import { listEvents } from '../../../lib/data/quotations.ts'
import { canUseEvents, canUseStaff, planDetails } from '../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { EventList, Locked } from '../../ui/parts.tsx'

export const generateMetadata = titled('অনুষ্ঠান', 'Events')

export default async function Events({ searchParams }: { searchParams: Promise<{ past?: string }> }) {
  const { businessId, plan } = await requireRole('owner', 'manager'), i = await getI18n(), { t } = i, past = (await searchParams).past === '1'
  if (!canUseEvents(plan)) return <><h1>{t('অনুষ্ঠান', 'Events')}</h1><Locked i={i} title={t('অনুষ্ঠান, খরচ আর বাকি', 'Events, expenses and dues')} plan={planDetails(i).pro.name} /></>
  return (
    <>
      <h1>{t('অনুষ্ঠান', 'Events')}</h1>
      <nav className="chips"><Link href="/events" aria-current={!past ? 'true' : undefined}>{t('সামনের', 'Upcoming')}</Link><Link href="/events?past=1" aria-current={past ? 'true' : undefined}>{t('হয়ে গেছে', 'Past')}</Link></nav>
      <EventList i={i} rows={await listEvents(businessId, past ? 'past' : 'upcoming')} staff={canUseStaff(plan)} empty={t('কোটেশন পাকা করলে সেটা এখানে অনুষ্ঠান হয়ে আসে।', 'Confirming a quotation turns it into an event here.')} />
    </>
  )
}
