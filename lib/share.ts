import type { Quotation } from './data/quotations.ts'
import { EVENT_TYPES, type I18n } from './i18n.ts'

export function quotationText(q: Quotation, business: string, { t, number, plain, money, label, longDate, guests }: I18n): string {
  return [
    business, `${t('কোটেশন', 'Quotation', 'कोटेशन')} #${plain(q.number)}`, `${q.customer}, ${label(EVENT_TYPES, q.event_type)}, ${longDate(q.event_date)}, ${guests(q.guests)}`, '',
    ...q.items.map(i => `${i.name}: ${number(i.quantity)} × ₹${number(i.rate)} = ${money(i.quantity * i.rate)}`),
    ...(q.subtotal > q.total ? [`${t('ছাড়', 'Discount', 'छूट')}: ${money(q.subtotal - q.total)}`] : []),
    `${t('সর্বমোট', 'Total', 'कुल रकम')}: ${money(q.total)}`, ...(q.advance ? [`${t('অগ্রিম', 'Advance', 'एडवांस')}: ${money(q.advance)}`] : []), ...(q.terms ? ['', q.terms] : []),
  ].join('\n')
}

/** Opens the customer's chat when the number is an Indian mobile, otherwise WhatsApp's own contact list. */
export function whatsAppLink(phone: string, text: string): string {
  const mobile = phone.match(/^(?:0|91)?([6-9]\d{9})$/)?.[1]
  return `https://wa.me/${mobile ? '91' + mobile : ''}?text=${encodeURIComponent(text)}`
}
