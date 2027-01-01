import { getBusiness, listMenu } from '../../../../lib/data/business.ts'
import { customerNames } from '../../../../lib/data/customers.ts'
import { quotationsThisMonth } from '../../../../lib/data/quotations.ts'
import { FREE_QUOTATIONS, planDetails } from '../../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../../lib/session.ts'
import { Locked } from '../../../ui/parts.tsx'
import { saveQuotationAction } from '../../actions.ts'
import { QuotationEditor } from '../editor.tsx'

export const generateMetadata = titled('নতুন কোটেশন', 'New quotation', 'नया कोटेशन')

export default async function NewQuotation({ searchParams }: { searchParams: Promise<{ customer?: string }> }) {
  const { businessId, plan } = await requireRole('owner', 'manager'), i = await getI18n()
  if (plan === 'free' && await quotationsThisMonth(businessId) >= FREE_QUOTATIONS)
    return <Locked i={i} title={i.t('এ মাসের ফ্রি কোটেশন শেষ', 'This month’s free quotations are used up', 'इस महीने के फ़्री कोटेशन ख़त्म हो गए')} plan={planDetails(i).pro.name} />
  const [business, customers, menu, { customer }] = await Promise.all([getBusiness(businessId), customerNames(businessId), listMenu(businessId), searchParams])
  return (
    <>
      <h1>{i.t('নতুন কোটেশন', 'New quotation', 'नया कोटेशन')}</h1>
      <QuotationEditor action={saveQuotationAction.bind(null, null)} isNew back="/quotations" customers={customers} menu={menu} items={[]} draft={{
        customer: customers.some(c => c.id === customer) ? customer! : customers.length ? '' : 'new', event_type: 'wedding', event_date: '', slot: 'night', guests: '', venue: '',
        discount: '', discount_is_percent: false, advance: '', terms: business.terms }} />
    </>
  )
}
