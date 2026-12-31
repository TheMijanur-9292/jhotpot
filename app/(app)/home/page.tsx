import Link from 'next/link'
import { getBusiness } from '../../../lib/data/business.ts'
import { homeFigures } from '../../../lib/data/home.ts'
import { listEvents, openQuotations } from '../../../lib/data/quotations.ts'
import { SLOTS } from '../../../lib/i18n.ts'
import { canUseStaff } from '../../../lib/plans.ts'
import { getI18n, requireRole } from '../../../lib/session.ts'
import { Icon } from '../../ui/icons.tsx'
import { Leaf } from '../../ui/leaf.tsx'
import { EventList, eventName, Figures, QuotationList } from '../../ui/parts.tsx'
import { EmployeeView } from '../employees/view.tsx'

export default async function Home() {
  const session = await requireRole('owner', 'manager', 'employee'), i = await getI18n(), { t, number, money } = i
  if (session.role === 'employee') return <EmployeeView businessId={session.businessId} id={session.employeeId!} access="self" />
  const [figures, events, open, business] = await Promise.all([homeFigures(session.businessId), listEvents(session.businessId, 'upcoming'), openQuotations(session.businessId), getBusiness(session.businessId)])
  const next = events[0], staff = canUseStaff(session.plan), owner = session.role === 'owner'
  const steps = [
    owner && !business.phone && { href: '/business', text: t('ব্যবসার ফোন, ঠিকানা আর লোগো দাও', 'Add your phone, address and logo') },
    !figures.menu && { href: '/menu', text: t('মেনু আর রেট বসাও', 'Set your menu and rates') },
    !figures.quotations && { href: '/quotations/new', text: t('প্রথম কোটেশন বানাও', 'Make your first quotation') },
  ].filter(step => !!step)
  return (
    <>
      <section className="hero"><div>
        {next ? <>
          <h1>{eventName(i, next)}: {i.away(next.event_date)}</h1>
          <p>{i.date(next.event_date)}, {i.label(SLOTS, next.slot)}, {i.guests(next.guests)}<br />{next.venue}</p>
          {staff && <><p>{t(`${number(next.staff_needed)} জনের মধ্যে ${number(next.staff)} জন কর্মচারী ঠিক হয়েছে`, `${next.staff} of ${next.staff_needed} staff assigned`)}</p><div className="meter"><i style={{ width: `${Math.min(100, next.staff / next.staff_needed * 100)}%` }} /></div></>}
        </> : <><h1>{t('নমস্কার', 'Welcome')}, {session.userName}</h1><p>{t('একটা কোটেশন পাকা করলে সেটা এখানে অনুষ্ঠান হয়ে আসবে।', 'Once you confirm a quotation, it shows up here as an event.')}</p></>}
        <div className="row"><Link className="button primary" href="/quotations/new"><Icon name="plus" />{t('নতুন কোটেশন', 'New quotation')}</Link>{next && staff && <Link className="button" href={`/events/${next.id}`}>{t('লোক ঠিক করো', 'Assign staff')}</Link>}</div>
      </div><Leaf label={t('কলাপাতায় সাজানো খাবার', 'Food served on a banana leaf')} /></section>
      {steps.length > 0 && <section className="panel"><h2>{t('শুরু করতে এগুলো করো', 'To get started')}</h2>{steps.map(s => <Link key={s.href} href={s.href}>{s.text}</Link>)}</section>}
      <Figures items={owner ? [
        [money(figures.next30), t('আগামী ৩০ দিনের পাকা অর্ডার', 'Confirmed, next 30 days')], [money(figures.owed), t('কাস্টমারের কাছে বাকি', 'Customers owe')],
        ...(staff ? [[money(figures.wages), t('কর্মচারীদের পাওনা', 'Owed to employees')] as [string, string]] : []), [number(figures.open), t('উত্তরের অপেক্ষায় কোটেশন', 'Quotations open')],
      ] : [[number(events.length), t('সামনের অনুষ্ঠান', 'Upcoming events')], [number(figures.open), t('উত্তরের অপেক্ষায় কোটেশন', 'Quotations open')], [number(figures.customers), t('কাস্টমার', 'Customers')]]} />
      <div className="two">
        <section><h2>{t('সামনের অনুষ্ঠান', 'Upcoming events')}</h2><EventList i={i} rows={events.slice(0, 5)} staff={staff} empty={t('এখনও কিছু নেই।', 'Nothing yet.')} /></section>
        <section><h2>{t('যে কোটেশন এখনও পাকা হয়নি', 'Quotations not confirmed yet')}</h2><QuotationList i={i} rows={open.slice(0, 5)} empty={t('এখনও কিছু নেই।', 'Nothing yet.')} /></section>
      </div>
    </>
  )
}
