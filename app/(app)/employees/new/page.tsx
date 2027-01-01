import { getI18n, requireStaff, titled } from '../../../../lib/session.ts'
import { EmployeeForm } from '../form.tsx'

export const generateMetadata = titled('নতুন কর্মচারী', 'New employee', 'नया कर्मचारी')

export default async function NewEmployee() {
  await requireStaff('owner')
  return <><h1>{(await getI18n()).t('নতুন কর্মচারী', 'New employee', 'नया कर्मचारी')}</h1><EmployeeForm /></>
}
