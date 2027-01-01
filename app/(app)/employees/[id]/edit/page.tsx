import { notFound } from 'next/navigation'
import { getEmployee } from '../../../../../lib/data/employees.ts'
import { requireStaff, titled } from '../../../../../lib/session.ts'
import { EmployeeForm } from '../../form.tsx'

export const generateMetadata = titled('কর্মচারী বদলাও', 'Edit employee', 'कर्मचारी बदलें')

export default async function EditEmployee({ params }: { params: Promise<{ id: string }> }) {
  const { businessId } = await requireStaff('owner'), employee = await getEmployee(businessId, (await params).id)
  if (!employee) notFound()
  return <><h1>{employee.name}</h1><EmployeeForm employee={employee} /></>
}
