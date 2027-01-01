import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getBusiness } from '../../../../lib/data/business.ts'
import { getQuotation } from '../../../../lib/data/quotations.ts'
import { EVENT_TYPES, SLOTS, STATUSES } from '../../../../lib/i18n.ts'
import { canUseEvents } from '../../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../../lib/session.ts'
import { quotationText, whatsAppLink } from '../../../../lib/share.ts'
import { ActionButton, CopyButton, PrintButton } from '../../../ui/forms.tsx'
import { Back, eventName, Status } from '../../../ui/parts.tsx'
import { deleteQuotationAction, setStatusAction } from '../../actions.ts'

export const generateMetadata = titled('কোটেশন', 'Quotation', 'कोटेशन')

export default async function QuotationPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole('owner', 'manager'), i = await getI18n(), { t, money, number } = i
  const [q, b] = await Promise.all([getQuotation(session.businessId, (await params).id), getBusiness(session.businessId)])
  if (!q) notFound()
  const text = quotationText(q, b.name, i)
  return (
    <>
      <div className="screen">
        <Back href="/quotations">{t('সব কোটেশন', 'All quotations', 'सभी कोटेशन')}</Back>
        <div className="row between"><h1>{eventName(i, q)}</h1><Status i={i} status={q.status} /></div>
        <div className="row"><a className="button green" href={whatsAppLink(q.customer_phone, text)} target="_blank" rel="noopener noreferrer">{t('হোয়াটসঅ্যাপে পাঠাও', 'Send on WhatsApp', 'WhatsApp पर भेजें')}</a>
          <PrintButton label={t('PDF বা প্রিন্ট', 'PDF or print', 'PDF या प्रिंट')} /><CopyButton text={text} label={t('লেখা কপি', 'Copy text', 'टेक्स्ट कॉपी करें')} /><Link className="button" href={`/quotations/${q.id}/edit`}>{t('বদলাও', 'Edit', 'बदलें')}</Link>
          <Link className="button" href={`/quotations/${q.id}/edit?copy=1`}>{t('নকল করো', 'Duplicate', 'कॉपी बनाएँ')}</Link></div>
        <section><h2>{t('অবস্থা', 'Status', 'स्थिति')}</h2><div className="segments">{Object.keys(STATUSES).map(s => <ActionButton key={s} className="segment" pressed={s === q.status} label={i.label(STATUSES, s)} action={setStatusAction.bind(null, q.id, s)} />)}</div></section>
        {q.status === 'confirmed' && <p><Link className="button primary" href={`/events/${q.id}`}>{t('অনুষ্ঠান ও ডিউটি দেখো', 'Open the event', 'कार्यक्रम देखें')}</Link></p>}
      </div>
      <article className="paper">
        <header>{b.logo && canUseEvents(session.plan) ? <img src={b.logo} alt="" width="56" height="56" /> : <b className="letter">{Array.from(b.name)[0]}</b>}<div><h2>{b.name}</h2><p>{[b.address, b.phone].filter(Boolean).join(', ')}</p></div></header>
        <div className="body">
          <div className="row between top-line"><p><b>{q.customer}</b><br />{i.label(EVENT_TYPES, q.event_type)}, {i.guests(q.guests)}<br />{q.venue}</p><p className="end">{t('কোটেশন', 'Quotation', 'कोटेशन')} #{i.plain(q.number)}<br />{i.longDate(q.event_date)}<br />{i.label(SLOTS, q.slot)}</p></div>
          <table><thead><tr><th>{t('বিবরণ', 'Item', 'विवरण')}</th><th>{t('সংখ্যা', 'Qty', 'संख्या')}</th><th>{t('দর', 'Rate', 'रेट')}</th><th>{t('মোট', 'Total', 'कुल')}</th></tr></thead>
            <tbody>{q.items.map((x, n) => <tr key={n}><td>{x.name}</td><td>{number(x.quantity)}</td><td>{number(x.rate)}</td><td>{number(x.quantity * x.rate)}</td></tr>)}</tbody></table>
          <div className="sum">{q.subtotal > q.total && <p><span>{t('ছাড়', 'Discount', 'छूट')}</span><span className="number">− {money(q.subtotal - q.total)}</span></p>}
            <p className="big"><span>{t('সর্বমোট', 'Total', 'कुल रकम')}</span><span className="number">{money(q.total)}</span></p>{q.advance > 0 && <p><span>{t('অগ্রিম লাগবে', 'Advance due', 'एडवांस देना है')}</span><span className="number">{money(q.advance)}</span></p>}</div>
          {q.terms && <p className="terms">{q.terms}</p>}
        </div>
      </article>
      <div className="screen"><ActionButton className="button danger" label={t('কোটেশন মুছে দাও', 'Delete quotation', 'कोटेशन हटाएँ')} confirm={t('মুছে গেলে আর ফেরানো যাবে না। মুছবে?', 'This cannot be undone. Delete it?', 'हटाने के बाद वापस नहीं आएगा। हटाएँ?')} action={deleteQuotationAction.bind(null, q.id)} /></div>
    </>
  )
}
