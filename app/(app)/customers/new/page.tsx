import { getI18n, requireRole, titled } from '../../../../lib/session.ts'
import { CustomerForm } from '../form.tsx'

export const generateMetadata = titled('নতুন কাস্টমার', 'New customer', 'नया ग्राहक')

export default async function NewCustomer() {
  await requireRole('owner', 'manager')
  return <><h1>{(await getI18n()).t('নতুন কাস্টমার', 'New customer', 'नया ग्राहक')}</h1><CustomerForm /></>
}
