import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { eventStaff, listExpenses, listReceipts } from '../../../../lib/data/events.ts'
import { getQuotation } from '../../../../lib/data/quotations.ts'
import { JOBS, SLOTS, today } from '../../../../lib/i18n.ts'
import { canUseEvents, canUseStaff, planDetails } from '../../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../../lib/session.ts'
import { ActionButton, Form } from '../../../ui/forms.tsx'
import { Icon } from '../../../ui/icons.tsx'
import { Back, eventName, Locked, ProfitBar } from '../../../ui/parts.tsx'
import { addExpenseAction, addReceiptAction, assignAction, deleteExpenseAction, deleteReceiptAction, setStaffNeededAction } from '../../actions.ts'

export const generateMetadata = titled('অনুষ্ঠান', 'Event', 'कार्यक्रम')

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { businessId, plan, role } = await requireRole('owner', 'manager'), i = await getI18n(), { t, number, money } = i, { id } = await params
  if (!canUseEvents(plan)) redirect('/events')
  const q = await getQuotation(businessId, id)
  if (!q) notFound()
  if (q.status !== 'confirmed') redirect(`/quotations/${id}`)
  const [staff, receipts, expenses] = await Promise.all([eventStaff(businessId, id), listReceipts(businessId, id), listExpenses(businessId, id)])
  const owner = role === 'owner', sure = t('মুছবে?', 'Delete?', 'हटाएँ?')
  return (
    <>
      <Back href="/events">{t('সব অনুষ্ঠান', 'All events', 'सभी कार्यक्रम')}</Back>
      <div><h1>{eventName(i, q)}</h1><p>{i.longDate(q.event_date)}, {i.label(SLOTS, q.slot)}, {i.guests(q.guests)}<br />{q.venue}</p></div>
      <div className="row"><Link className="button" href={`/quotations/${id}`}>{t('কোটেশন দেখো', 'Open quotation', 'कोटेशन देखें')}</Link></div>
      {staff.filter(s => s.assigned && s.busy).map(s => <p className="warning" key={s.id}>{t(`${s.name} একই সময়ে ${s.busy}-এর অনুষ্ঠানেও আছে।`, `${s.name} is also on the event of ${s.busy} at the same time.`, `${s.name} उसी समय ${s.busy} के कार्यक्रम में भी हैं।`)}</p>)}
      <div className="two">
        {canUseStaff(plan) ? <section>
          <h2>{t('ডিউটি', 'Duties', 'ड्यूटी')}: {number(q.staff)}/{number(q.staff_needed)}</h2>
          {staff.length ? <ul className="list">{staff.map(s => <li key={s.id}><div><span><b>{s.name}</b><br /><span className="muted">{i.label(JOBS, s.job)}{s.busy && <>, <span className="bad">{t('ওই সময়ে অন্য অনুষ্ঠানে', 'busy then', 'उस समय दूसरे कार्यक्रम में')}</span></>}</span></span>
            <ActionButton className={s.assigned ? 'button green' : 'button'} pressed={s.assigned} label={s.assigned ? t('আছে', 'On duty', 'ड्यूटी पर') : t('দাও', 'Assign', 'लगाएँ')} action={assignAction.bind(null, id, s.id, !s.assigned)} /></div></li>)}</ul>
            : <p className="muted">{t('আগে কর্মচারী যোগ করো।', 'Add employees first.', 'पहले कर्मचारी जोड़ें।')} <Link href="/employees">{t('কর্মচারী', 'Employees', 'कर्मचारी')}</Link></p>}
          <Form inline action={setStaffNeededAction.bind(null, id)} submit={t('ঠিক আছে', 'Set', 'ठीक है')} fields={[{ name: 'staff_needed', label: t('মোট কতজন লাগবে', 'People needed', 'कुल कितने लोग चाहिए'), value: String(q.staff_needed), numeric: true, required: true }]} />
        </section> : <Locked i={i} title={t('কর্মচারীর ডিউটি', 'Staff duties', 'कर्मचारियों की ड्यूटी')} plan={planDetails(i).business.name} />}
        <div className="stack">
          <section><h2>{t('কাস্টমারের টাকা', 'Customer payments', 'ग्राहक के भुगतान')}</h2>
            <ul className="list">{receipts.map(r => <li key={r.id}><div><span>{i.date(r.day)}</span><span className="row"><span className="number">{money(r.amount)}</span>{owner && <ActionButton className="remove" label={<Icon name="close" />} confirm={sure} action={deleteReceiptAction.bind(null, r.id)} />}</span></div></li>)}</ul>
            <div className="sum"><p><span>{t('মোট', 'Total', 'कुल')}</span><span className="number">{money(q.total)}</span></p><p className="big"><span>{t('বাকি', 'Due', 'बाक़ी')}</span><span className={`number ${q.due > 0 ? 'bad' : 'good'}`}>{money(q.due)}</span></p></div>
            <Form inline action={addReceiptAction.bind(null, id)} submit={t('টাকা পেলাম', 'Record payment', 'भुगतान दर्ज करें')} fields={[{ name: 'amount', label: t('কত টাকা', 'Amount', 'रकम'), numeric: true, required: true }, { name: 'day', label: t('তারিখ', 'Date', 'तारीख़'), type: 'date', value: today(), required: true }]} /></section>
          <section><h2>{t('খরচ', 'Expenses', 'ख़र्च')}</h2>
            <ul className="list">{expenses.map(e => <li key={e.id}><div><span>{e.description}</span><span className="row"><span className="number">{money(e.amount)}</span><ActionButton className="remove" label={<Icon name="close" />} confirm={sure} action={deleteExpenseAction.bind(null, e.id)} /></span></div></li>)}</ul>
            <Form inline action={addExpenseAction.bind(null, id)} submit={t('খরচ লেখো', 'Add expense', 'ख़र्च जोड़ें')} fields={[{ name: 'description', label: t('কীসের খরচ', 'What for', 'किस चीज़ का'), required: true }, { name: 'amount', label: t('কত টাকা', 'Amount', 'रकम'), numeric: true, required: true }]} /></section>
          {owner && canUseStaff(plan) && <section><h2>{t('আনুমানিক লাভ', 'Estimated profit', 'अनुमानित मुनाफ़ा')}</h2><ProfitBar i={i} money={q} /></section>}
        </div>
      </div>
    </>
  )
}
