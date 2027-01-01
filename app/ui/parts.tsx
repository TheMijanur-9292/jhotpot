import Link from 'next/link'
import type { ReactNode } from 'react'
import type { QuotationRow } from '../../lib/data/quotations.ts'
import { EVENT_TYPES, SLOTS, STATUSES, daysBetween, today, type I18n } from '../../lib/i18n.ts'
import { Icon } from './icons.tsx'

export const Back = ({ href, children }: { href: string; children: ReactNode }) => <p><Link className="button" href={href}><Icon name="back" />{children}</Link></p>
export const Status = ({ i, status }: { i: I18n; status: string }) => <span className={`tag ${status}`}>{i.label(STATUSES, status)}</span>
export const Figures = ({ items }: { items: [value: string, label: string][] }) => <dl className="figures">{items.map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
export const eventName = (i: I18n, q: { customer: string; event_type: string }) => `${q.customer}, ${i.label(EVENT_TYPES, q.event_type)}`

export function QuotationList({ i, rows, empty }: { i: I18n; rows: QuotationRow[]; empty: string }) {
  if (!rows.length) return <p className="muted">{empty}</p>
  return <ul className="list">{rows.map(q => (
    <li key={q.id}><Link href={`/quotations/${q.id}`}><span><b>{eventName(i, q)}</b><br /><span className="muted">#{i.plain(q.number)}, {i.date(q.event_date)}, {i.guests(q.guests)}</span></span>
      <span className="end"><span className="number">{i.money(q.total)}</span><br /><Status i={i} status={q.status} /></span></Link></li>
  ))}</ul>
}

export function EventList({ i, rows, empty, staff }: { i: I18n; rows: QuotationRow[]; empty: string; staff: boolean }) {
  if (!rows.length) return <p className="muted">{empty}</p>
  return <ul className="list">{rows.map(q => {
    const missing = daysBetween(today(), q.event_date) >= 0 ? q.staff_needed - q.staff : 0
    return <li key={q.id}><Link href={`/events/${q.id}`}><span><b>{eventName(i, q)}</b><br /><span className="muted">{i.date(q.event_date)}, {i.label(SLOTS, q.slot)}{q.venue && `, ${q.venue}`}</span></span>
      <span className="end">{i.away(q.event_date)}{staff && <><br /><span className={q.clashes || missing > 0 ? 'bad' : 'good'}>{q.clashes ? i.t('একই সময়ে দুই জায়গায়', 'Double-booked', 'एक ही समय दो जगह') : missing > 0 ? i.t(`${i.number(missing)} জন লোক লাগবে`, `${missing} more needed`, `${i.number(missing)} लोग और चाहिए`) : i.t('লোক ঠিক আছে', 'Staffed', 'लोग पूरे हैं')}</span></>}</span></Link></li>
  })}</ul>
}

export function ProfitBar({ i, money, scale = 1 }: { i: I18n; money: { total: number; wages: number; expenses: number; profit: number }; scale?: number }) {
  const whole = Math.max(money.total, money.wages + money.expenses, 1), width = (n: number) => ({ width: `${Math.max(0, n) / whole * 100}%` })
  return <div>
    <div className="profit" style={{ width: `${Math.max(12, scale * 100)}%` }} aria-hidden="true"><i className="cost" style={width(money.expenses)} /><i className="wage" style={width(money.wages)} /><i className="gain" style={width(money.profit)} /></div>
    <p className="row small"><span><b className="bad">{i.t('খরচ', 'Costs', 'ख़र्च')}</b> {i.money(money.expenses)}</span><span><b>{i.t('মজুরি', 'Wages', 'मज़दूरी')}</b> {i.money(money.wages)}</span>
      <span><b className={money.profit < 0 ? 'bad' : 'good'}>{money.profit < 0 ? i.t('লোকসান', 'Loss', 'घाटा') : i.t('লাভ', 'Profit', 'मुनाफ़ा')}</b> {i.money(money.profit)}</span></p>
  </div>
}

export function Locked({ i, title, plan }: { i: I18n; title: string; plan: string }) {
  return <section className="panel"><h2>{title}</h2><p>{i.t(`এই অংশটা ${plan} প্ল্যানে আছে।`, `This part is in the ${plan} plan.`, `यह हिस्सा ${plan} प्लान में है।`)}</p><p><Link className="button primary" href="/plan">{i.t('প্ল্যান দেখো', 'See plans', 'प्लान देखें')}</Link></p></section>
}
