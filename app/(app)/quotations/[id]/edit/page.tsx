import { notFound } from 'next/navigation'
import { listMenu } from '../../../../../lib/data/business.ts'
import { customerNames } from '../../../../../lib/data/customers.ts'
import { getQuotation } from '../../../../../lib/data/quotations.ts'
import { getI18n, requireRole, titled } from '../../../../../lib/session.ts'
import { saveQuotationAction } from '../../../actions.ts'
import { QuotationEditor } from '../../editor.tsx'

export const generateMetadata = titled('কোটেশন বদলাও', 'Edit quotation', 'कोटेशन बदलें')

export default async function EditQuotation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ copy?: string }> }) {
  const { businessId } = await requireRole('owner', 'manager'), i = await getI18n(), { id } = await params, copy = (await searchParams).copy === '1'
  const [q, customers, menu] = await Promise.all([getQuotation(businessId, id), customerNames(businessId), listMenu(businessId)])
  if (!q) notFound()
  return (
    <>
      <h1>{copy ? i.t('আগেরটার মতো নতুন কোটেশন', 'New quotation from this one', 'इसी से नया कोटेशन') : `${i.t('কোটেশন', 'Quotation', 'कोटेशन')} #${i.plain(q.number)}`}</h1>
      <QuotationEditor action={saveQuotationAction.bind(null, copy ? null : id)} isNew={false} back={`/quotations/${id}`} customers={customers} menu={menu} items={q.items} draft={{
        customer: q.customer_id, event_type: q.event_type, event_date: copy ? '' : q.event_date, slot: q.slot, guests: String(q.guests), venue: q.venue,
        discount: q.discount ? String(q.discount) : '', discount_is_percent: q.discount_is_percent, advance: q.advance ? String(q.advance) : '', terms: q.terms }} />
    </>
  )
}
