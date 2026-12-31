import { getBusiness } from '../../../lib/data/business.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { changePasswordAction } from '../../account-actions.ts'
import { Form } from '../../ui/forms.tsx'
import { saveBusinessAction, saveLogoAction } from '../actions.ts'
import { LogoPicker } from './logo.tsx'

export const generateMetadata = titled('আমার ব্যবসা', 'My business')

export default async function BusinessPage() {
  const { businessId } = await requireRole('owner'), { t } = await getI18n(), b = await getBusiness(businessId)
  return (
    <>
      <h1>{t('আমার ব্যবসা', 'My business')}</h1>
      <div className="two">
        <Form action={saveBusinessAction} submit={t('সেভ করো', 'Save')} fields={[
          { name: 'name', label: t('ব্যবসার নাম', 'Business name'), value: b.name, required: true }, { name: 'phone', label: t('ফোন', 'Phone'), type: 'tel', value: b.phone }, { name: 'address', label: t('ঠিকানা', 'Address'), value: b.address },
          { name: 'terms', label: t('কোটেশনের শর্ত', 'Quotation terms'), value: b.terms, rows: 5, hint: t('প্রতিটা নতুন কোটেশনের নিচে বসবে।', 'Placed under every new quotation.') },
        ]} />
        <div className="stack">
          <section><h2>{t('লোগো', 'Logo')}</h2><LogoPicker logo={b.logo} save={saveLogoAction} /></section>
          <section><h2>{t('পাসওয়ার্ড বদলাও', 'Change password')}</h2><Form action={changePasswordAction} submit={t('বদলাও', 'Change')} fields={[
            { name: 'current', label: t('এখনকার পাসওয়ার্ড', 'Current password'), type: 'password', autoComplete: 'current-password', required: true }, { name: 'password', label: t('নতুন পাসওয়ার্ড', 'New password'), type: 'password', autoComplete: 'new-password', minLength: 10, required: true },
          ]} /></section>
        </div>
      </div>
    </>
  )
}
