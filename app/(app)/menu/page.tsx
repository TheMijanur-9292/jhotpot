import { listMenu } from '../../../lib/data/business.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { ActionButton, Form } from '../../ui/forms.tsx'
import { deleteMenuItemAction, saveMenuItemAction } from '../actions.ts'

export const generateMetadata = titled('মেনু ও রেট', 'Menu and rates', 'मेनू और रेट')

export default async function Menu() {
  const { businessId } = await requireRole('owner', 'manager'), { t, money } = await getI18n(), items = await listMenu(businessId)
  const kinds = { 1: t('প্রতি প্লেট', 'per plate', 'प्रति प्लेट'), 0: t('একবারে', 'fixed', 'एकमुश्त') }
  return (
    <>
      <h1>{t('মেনু ও রেট', 'Menu and rates', 'मेनू और रेट')}</h1>
      <section className="panel"><Form inline action={saveMenuItemAction} submit={t('সেভ করো', 'Save', 'सेव करें')} fields={[
        { name: 'name', label: t('জিনিস', 'Item', 'चीज़'), required: true }, { name: 'rate', label: t('রেট (টাকা)', 'Rate (₹)', 'रेट (₹)'), numeric: true, required: true }, { name: 'per_plate', label: t('কীভাবে ধরা হবে', 'Charged', 'कैसे गिना जाए'), options: kinds, value: '1' },
      ]} /><p className="muted">{t('আগের নাম আবার লিখলে তার রেট বদলে যাবে।', 'Saving a name that is already here changes its rate.', 'पहले से मौजूद नाम दोबारा सेव करने पर उसका रेट बदल जाता है।')}</p></section>
      {items.length ? <ul className="list">{items.map(m => <li key={m.id}><div><span><b>{m.name}</b><br /><span className="muted"><span className="number">{money(m.rate)}</span> {kinds[m.per_plate ? 1 : 0]}</span></span><ActionButton className="button danger" label={t('মুছে দাও', 'Delete', 'हटाएँ')} confirm={t('মুছবে?', 'Delete?', 'हटाएँ?')} action={deleteMenuItemAction.bind(null, m.id)} /></div></li>)}</ul>
        : <p className="muted">{t('এখনও মেনুতে কিছু নেই।', 'Nothing on the menu yet.', 'अभी मेनू में कुछ नहीं है।')}</p>}
    </>
  )
}
