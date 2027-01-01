import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getEmployee } from '../../../../lib/data/employees.ts'
import { today } from '../../../../lib/i18n.ts'
import { getI18n, requireStaff, titled } from '../../../../lib/session.ts'
import { ActionButton, Form } from '../../../ui/forms.tsx'
import { Back } from '../../../ui/parts.tsx'
import { deleteEmployeeAction, payEmployeeAction, setActiveAction } from '../../actions.ts'
import { EmployeeView } from '../view.tsx'

export const generateMetadata = titled('কর্মচারী', 'Employee', 'कर्मचारी')

export default async function EmployeePage({ params }: { params: Promise<{ id: string }> }) {
  const { businessId, role } = await requireStaff('owner', 'manager'), { t } = await getI18n(), { id } = await params, owner = role === 'owner', e = await getEmployee(businessId, id)
  if (!e) notFound()
  return (
    <>
      <Back href="/employees">{t('সব কর্মচারী', 'All employees', 'सभी कर्मचारी')}</Back>
      <EmployeeView businessId={businessId} id={id} access={owner ? 'owner' : 'manager'} />
      {owner && <>
        <section className="panel"><h2>{t('টাকা দাও', 'Pay', 'भुगतान करें')}</h2><p>{t('পাওনার চেয়ে বেশি দিলে সেটা অগ্রিম হিসেবে থাকবে।', 'Anything above what is owed counts as an advance.', 'बकाया से ज़्यादा दी गई रकम एडवांस मानी जाएगी।')}</p>
          <Form inline action={payEmployeeAction.bind(null, id)} submit={t('লিখে রাখো', 'Record', 'दर्ज करें')} fields={[{ name: 'amount', label: t('কত টাকা', 'Amount', 'रकम'), numeric: true, required: true, value: e.due > 0 ? String(e.due) : '' }, { name: 'day', label: t('তারিখ', 'Date', 'तारीख़'), type: 'date', value: today(), required: true }]} /></section>
        <div className="row"><Link className="button" href={`/employees/${id}/edit`}>{t('বদলাও', 'Edit', 'बदलें')}</Link>
          {e.active ? <ActionButton label={t('কাজ ছেড়েছে', 'Mark as left', 'काम छोड़ दिया')} confirm={t('সামনের ডিউটি আর লগইন বন্ধ হবে। পুরোনো হিসেব থাকবে।', 'Upcoming duties and the login end. Past records stay.', 'आने वाली ड्यूटी और लॉगिन बंद हो जाएँगे। पुराना हिसाब रहेगा।')} action={setActiveAction.bind(null, id, false)} /> : <ActionButton label={t('আবার কাজে নাও', 'Take back', 'काम पर वापस लें')} action={setActiveAction.bind(null, id, true)} />}
          <ActionButton className="button danger" label={t('মুছে দাও', 'Delete', 'हटाएँ')} confirm={t('মুছে গেলে আর ফেরানো যাবে না। মুছবে?', 'This cannot be undone. Delete?', 'हटाने के बाद वापस नहीं आएगा। हटाएँ?')} action={deleteEmployeeAction.bind(null, id)} /></div>
      </>}
    </>
  )
}
