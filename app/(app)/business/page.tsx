import { getBusiness } from '../../../lib/data/business.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { changePasswordAction } from '../../account-actions.ts'
import { Form } from '../../ui/forms.tsx'
import { saveBusinessAction, saveLogoAction } from '../actions.ts'
import { LogoPicker } from './logo.tsx'

export const generateMetadata = titled('আমার ব্যবসা', 'My business', 'मेरा व्यवसाय')

export default async function BusinessPage() {
  const { businessId } = await requireRole('owner'), { t } = await getI18n(), b = await getBusiness(businessId)
  return (
    <>
      <h1>{t('আমার ব্যবসা', 'My business', 'मेरा व्यवसाय')}</h1>
      <div className="two">
        <Form action={saveBusinessAction} submit={t('সেভ করো', 'Save', 'सेव करें')} fields={[
          { name: 'name', label: t('ব্যবসার নাম', 'Business name', 'व्यवसाय का नाम'), value: b.name, required: true }, { name: 'phone', label: t('ফোন', 'Phone', 'फ़ोन'), type: 'tel', value: b.phone }, { name: 'address', label: t('ঠিকানা', 'Address', 'पता'), value: b.address },
          { name: 'terms', label: t('কোটেশনের শর্ত', 'Quotation terms', 'कोटेशन की शर्तें'), value: b.terms, rows: 5, hint: t('প্রতিটা নতুন কোটেশনের নিচে বসবে।', 'Placed under every new quotation.', 'हर नए कोटेशन के नीचे दिखेंगी।') },
        ]} />
        <div className="stack">
          <section><h2>{t('লোগো', 'Logo', 'लोगो')}</h2><LogoPicker logo={b.logo} save={saveLogoAction} /></section>
          <section><h2>{t('পাসওয়ার্ড বদলাও', 'Change password', 'पासवर्ड बदलें')}</h2><Form action={changePasswordAction} submit={t('বদলাও', 'Change', 'बदलें')} fields={[
            { name: 'current', label: t('এখনকার পাসওয়ার্ড', 'Current password', 'मौजूदा पासवर्ड'), type: 'password', autoComplete: 'current-password', required: true }, { name: 'password', label: t('নতুন পাসওয়ার্ড', 'New password', 'नया पासवर्ड'), type: 'password', autoComplete: 'new-password', minLength: 10, required: true },
          ]} /></section>
        </div>
      </div>
    </>
  )
}
