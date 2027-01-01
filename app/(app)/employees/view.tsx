import { notFound } from 'next/navigation'
import { employeeAttendance, employeeDuties, employeePayments, getEmployee } from '../../../lib/data/employees.ts'
import { ATTENDANCE, EVENT_TYPES, JOBS, PAY_TYPES, SLOTS } from '../../../lib/i18n.ts'
import { getI18n } from '../../../lib/session.ts'
import { ActionButton } from '../../ui/forms.tsx'
import { Icon } from '../../ui/icons.tsx'
import { Figures } from '../../ui/parts.tsx'
import { deleteStaffPaymentAction } from '../actions.ts'

/** One employee. A manager sees duties and attendance; pay is for the owner and the employee. */
export async function EmployeeView({ businessId, id, access }: { businessId: string; id: string; access: 'owner' | 'manager' | 'self' }) {
  const e = await getEmployee(businessId, id)
  if (!e) notFound()
  const i = await getI18n(), { t, money, number } = i, pay = access !== 'manager'
  const [duties, attendance, payments] = await Promise.all([employeeDuties(businessId, id), employeeAttendance(businessId, id), pay ? employeePayments(businessId, id) : []])
  return (
    <>
      <div><h1>{e.name}</h1><p>{[i.label(JOBS, e.job), e.phone, !e.active && t('কাজ ছেড়েছে', 'Left', 'काम छोड़ दिया')].filter(Boolean).join(', ')}{pay && <><br />{money(e.wage)} {i.label(PAY_TYPES, e.pay_type)}</>}</p></div>
      {pay && <Figures items={[[money(e.due), t('পাওনা', 'Owed', 'बकाया')], [money(e.earned), t('মোট আয়', 'Earned', 'कुल कमाई')], [money(e.paid), t('পেয়ে গেছে', 'Received', 'मिल चुका')], [number(e.days), t('কাজের দিন', 'Days worked', 'काम के दिन')]]} />}
      <div className="two">
        <section><h2>{t('সামনের ডিউটি', 'Upcoming duties', 'आने वाली ड्यूटी')}</h2>{duties.length ? <ul className="list">{duties.map(d => <li key={d.id}><div><span><b>{i.label(EVENT_TYPES, d.event_type)}{d.venue && `, ${d.venue}`}</b><br /><span className="muted">{i.date(d.event_date)}, {i.label(SLOTS, d.slot)}</span></span><span>{i.away(d.event_date)}</span></div></li>)}</ul> : <p className="muted">{t('এখন ডিউটি নেই।', 'No duties now.', 'अभी कोई ड्यूटी नहीं है।')}</p>}</section>
        <section><h2>{t('হাজিরা', 'Attendance', 'हाज़िरी')}</h2>{attendance.length ? <ul className="list tight">{attendance.map(a => <li key={a.day}><div><span>{i.date(a.day)}</span><span className={a.status === 'absent' ? 'bad' : undefined}>{i.label(ATTENDANCE, a.status)}{a.overtime_hours > 0 && t(`, ওভারটাইম ${number(a.overtime_hours)} ঘণ্টা`, `, ${a.overtime_hours} h overtime`, `, ओवरटाइम ${number(a.overtime_hours)} घंटे`)}</span></div></li>)}</ul> : <p className="muted">{t('এখনও হাজিরা নেই।', 'No attendance yet.', 'अभी हाज़िरी नहीं लगी है।')}</p>}</section>
        {pay && <section><h2>{t('টাকা দেওয়া', 'Payments', 'भुगतान')}</h2>{payments.length ? <ul className="list tight">{payments.map(p => <li key={p.id}><div><span>{i.date(p.day)}</span><span className="row"><span className="number">{money(p.amount)}</span>{access === 'owner' && <ActionButton className="remove" label={<Icon name="close" />} confirm={t('মুছবে?', 'Delete?', 'हटाएँ?')} action={deleteStaffPaymentAction.bind(null, p.id)} />}</span></div></li>)}</ul> : <p className="muted">{t('এখনও দেওয়া হয়নি।', 'Nothing paid yet.', 'अभी कुछ नहीं दिया गया।')}</p>}</section>}
      </div>
    </>
  )
}
