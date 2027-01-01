import Link from 'next/link'
import type { Employee } from '../../../lib/data/employees.ts'
import { JOBS } from '../../../lib/i18n.ts'
import { getI18n } from '../../../lib/session.ts'
import { Form } from '../../ui/forms.tsx'
import { saveEmployeeAction } from '../actions.ts'

export async function EmployeeForm({ employee: e }: { employee?: Employee }) {
  const { t, options } = await getI18n()
  return <Form action={saveEmployeeAction.bind(null, e?.id ?? null)} submit={t('সেভ করো', 'Save', 'सेव करें')} fields={[
    { name: 'name', label: t('নাম', 'Name', 'नाम'), value: e?.name, required: true }, { name: 'phone', label: t('ফোন', 'Phone', 'फ़ोन'), type: 'tel', value: e?.phone },
    { name: 'job', label: t('কাজ', 'Job', 'काम'), options: options(JOBS), value: e?.job ?? 'cook' },
    { name: 'pay_type', label: t('মজুরির ধরন', 'Pay type', 'मज़दूरी का तरीक़ा'), options: { day: t('দৈনিক', 'Daily', 'रोज़ाना'), month: t('মাসিক', 'Monthly', 'मासिक') }, value: e?.pay_type ?? 'day' },
    { name: 'wage', label: t('কত টাকা', 'Amount', 'रकम'), value: e && String(e.wage), numeric: true, required: true, hint: e && t('নতুন মজুরি এর পরের হাজিরা থেকে ধরা হবে।', 'A new wage counts from attendance marked after this.', 'नई मज़दूरी इसके बाद लगी हाज़िरी से गिनी जाएगी।') },
  ]}><Link className="button" href={e ? `/employees/${e.id}` : '/employees'}>{t('বাদ দাও', 'Discard', 'रहने दें')}</Link></Form>
}
