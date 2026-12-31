import { getI18n, requireStaff, titled } from '../../../../lib/session.ts'
import { EmployeeForm } from '../form.tsx'

export const generateMetadata = titled('নতুন কর্মচারী', 'New employee')

export default async function NewEmployee() {
  await requireStaff('owner')
  return <><h1>{(await getI18n()).t('নতুন কর্মচারী', 'New employee')}</h1><EmployeeForm /></>
}
