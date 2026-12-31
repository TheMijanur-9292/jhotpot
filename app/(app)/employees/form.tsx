import Link from 'next/link'
import type { Employee } from '../../../lib/data/employees.ts'
import { JOBS } from '../../../lib/i18n.ts'
import { getI18n } from '../../../lib/session.ts'
import { Form } from '../../ui/forms.tsx'
import { saveEmployeeAction } from '../actions.ts'

export async function EmployeeForm({ employee: e }: { employee?: Employee }) {
  const { t, options } = await getI18n()
  return <Form action={saveEmployeeAction.bind(null, e?.id ?? null)} submit={t('সেভ করো', 'Save')} fields={[
    { name: 'name', label: t('নাম', 'Name'), value: e?.name, required: true }, { name: 'phone', label: t('ফোন', 'Phone'), type: 'tel', value: e?.phone },
    { name: 'job', label: t('কাজ', 'Job'), options: options(JOBS), value: e?.job ?? 'cook' },
    { name: 'pay_type', label: t('মজুরির ধরন', 'Pay type'), options: { day: t('দৈনিক', 'Daily'), month: t('মাসিক', 'Monthly') }, value: e?.pay_type ?? 'day' },
    { name: 'wage', label: t('কত টাকা', 'Amount'), value: e && String(e.wage), numeric: true, required: true, hint: e && t('নতুন মজুরি এর পরের হাজিরা থেকে ধরা হবে।', 'A new wage counts from attendance marked after this.') },
  ]}><Link className="button" href={e ? `/employees/${e.id}` : '/employees'}>{t('বাদ দাও', 'Discard')}</Link></Form>
}
