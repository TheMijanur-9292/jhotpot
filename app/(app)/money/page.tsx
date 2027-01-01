import Link from 'next/link'
import { customersWhoOwe, eventMoney } from '../../../lib/data/events.ts'
import { canUseStaff, planDetails } from '../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { eventName, Locked, ProfitBar } from '../../ui/parts.tsx'

export const generateMetadata = titled('লাভ ও বাকি', 'Profit and dues', 'मुनाफ़ा और बाक़ी')

export default async function Money() {
  const { businessId, plan } = await requireRole('owner'), i = await getI18n(), { t, money } = i, title = <h1>{t('লাভ ও বাকি', 'Profit and dues', 'मुनाफ़ा और बाक़ी')}</h1>
  if (!canUseStaff(plan)) return <>{title}<Locked i={i} title={t('অনুষ্ঠান ধরে লাভ', 'Profit per event', 'हर कार्यक्रम का मुनाफ़ा')} plan={planDetails(i).business.name} /></>
  const [events, owing] = await Promise.all([eventMoney(businessId), customersWhoOwe(businessId)]), largest = Math.max(1, ...events.map(e => e.total))
  return (
    <>
      {title}
      <div className="two">
        <section><h2>{t('কোন অনুষ্ঠানে কত থাকল', 'What each event left', 'किस कार्यक्रम में कितना बचा')}</h2>
          {events.length ? <ul className="list">{events.map(e => <li key={e.id} className="padded"><Link className="quiet" href={`/events/${e.id}`}><b>{eventName(i, e)}</b> <span className="muted">{i.date(e.event_date)}</span></Link><ProfitBar i={i} money={e} scale={e.total / largest} /></li>)}</ul> : <p className="muted">{t('এখনও কোনো পাকা অনুষ্ঠান নেই।', 'No confirmed events yet.', 'अभी कोई पक्का कार्यक्रम नहीं है।')}</p>}
          <p className="muted">{t('খরচ পুরো লেখা না হলে লাভ বেশি দেখাবে।', 'Profit looks too high until all expenses are entered.', 'सारे ख़र्च दर्ज होने तक मुनाफ़ा ज़्यादा दिखेगा।')}</p></section>
        <section><h2>{t('কার কাছে কত বাকি', 'Who owes what', 'किस पर कितना बाक़ी')}</h2>
          {owing.length ? <ul className="list">{owing.map(c => <li key={c.id}><Link href={`/customers/${c.id}`}><span><b>{c.name}</b><br /><span className="muted">{c.phone}</span></span><b className="number bad">{money(c.due)}</b></Link></li>)}</ul> : <p className="muted">{t('কারও কাছে বাকি নেই।', 'Nobody owes anything.', 'किसी पर कुछ बाक़ी नहीं है।')}</p>}</section>
      </div>
    </>
  )
}
