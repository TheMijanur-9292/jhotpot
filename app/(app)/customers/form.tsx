import Link from 'next/link'
import type { Customer } from '../../../lib/data/customers.ts'
import { getI18n } from '../../../lib/session.ts'
import { Form } from '../../ui/forms.tsx'
import { saveCustomerAction } from '../actions.ts'

export async function CustomerForm({ customer: c }: { customer?: Customer }) {
  const { t } = await getI18n()
  return <Form action={saveCustomerAction.bind(null, c?.id ?? null)} submit={t('সেভ করো', 'Save')} fields={[
    { name: 'name', label: t('নাম', 'Name'), value: c?.name, required: true }, { name: 'phone', label: t('ফোন', 'Phone'), type: 'tel', value: c?.phone },
    { name: 'address', label: t('এলাকা বা ঠিকানা', 'Area or address'), value: c?.address }, { name: 'note', label: t('মনে রাখার কথা', 'Note'), value: c?.note, rows: 3 },
  ]}>{!c && <Link className="button" href="/customers">{t('বাদ দাও', 'Discard')}</Link>}</Form>
}
