import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getCustomer } from '../../../../lib/data/customers.ts'
import { customerQuotations } from '../../../../lib/data/quotations.ts'
import { getI18n, requireRole, titled } from '../../../../lib/session.ts'
import { ActionButton } from '../../../ui/forms.tsx'
import { Back, Figures, QuotationList } from '../../../ui/parts.tsx'
import { deleteCustomerAction } from '../../actions.ts'
import { CustomerForm } from '../form.tsx'

export const generateMetadata = titled('কাস্টমার', 'Customer', 'ग्राहक')

export default async function CustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { businessId } = await requireRole('owner', 'manager'), i = await getI18n(), { t, number, money } = i, { id } = await params
  const customer = await getCustomer(businessId, id)
  if (!customer) notFound()
  const quotations = await customerQuotations(businessId, id), confirmed = quotations.filter(q => q.status === 'confirmed'), sum = (key: 'total' | 'due') => confirmed.reduce((n, q) => n + q[key], 0)
  return (
    <>
      <Back href="/customers">{t('সব কাস্টমার', 'All customers', 'सभी ग्राहक')}</Back>
      <div className="row between"><h1>{customer.name}</h1><Link className="button primary" href={`/quotations/new?customer=${id}`}>{t('নতুন কোটেশন', 'New quotation', 'नया कोटेशन')}</Link></div>
      <Figures items={[[number(confirmed.length), t('পাকা অর্ডার', 'Confirmed orders', 'पक्के ऑर्डर')], [money(sum('total')), t('মোট কাজ', 'Total business', 'कुल काम')], [money(sum('due')), t('বাকি', 'Due', 'बाक़ी')]]} />
      <div className="two">
        <section><h2>{t('কোটেশন', 'Quotations', 'कोटेशन')}</h2><QuotationList i={i} rows={quotations} empty={t('এখনও কোটেশন নেই।', 'No quotations yet.', 'अभी कोई कोटेशन नहीं है।')} /></section>
        <section><h2>{t('তথ্য', 'Details', 'जानकारी')}</h2><CustomerForm customer={customer} /><p /><ActionButton className="button danger" label={t('মুছে দাও', 'Delete', 'हटाएँ')} confirm={t('মুছে গেলে আর ফেরানো যাবে না। মুছবে?', 'This cannot be undone. Delete?', 'हटाने के बाद वापस नहीं आएगा। हटाएँ?')} action={deleteCustomerAction.bind(null, id)} /></section>
      </div>
    </>
  )
}
