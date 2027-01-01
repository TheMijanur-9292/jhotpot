import type { Metadata } from 'next'
import Link from 'next/link'
import { listTenants } from '../../lib/data/admin.ts'
import { today } from '../../lib/i18n.ts'
import { planDetails, PRICES } from '../../lib/plans.ts'
import { getI18n, requireAdmin } from '../../lib/session.ts'
import { ActionButton } from '../ui/forms.tsx'
import { Figures } from '../ui/parts.tsx'
import { ownerResetLinkAction, setPlanAction } from './actions.ts'

export const metadata: Metadata = { title: 'SaaS', robots: { index: false } }

export default async function Admin() {
  await requireAdmin()
  const i = await getI18n(), { t, number, money, longDate } = i, names = planDetails(i), tenants = await listTenants()
  const paying = tenants.filter(b => b.plan !== 'free' && (!b.plan_until || b.plan_until >= today()))
  return (
    <>
      <header className="top"><Link className="brand" href="/home">{t('ঝটপট', 'Jhotpot', 'झटपट')}</Link><span>{t('SaaS মালিকের পাতা', 'SaaS owner', 'SaaS मालिक')}</span></header>
      <main>
        <h1>{t('সব ব্যবসা', 'All businesses', 'सभी व्यवसाय')}</h1>
        <Figures items={[[money(paying.reduce((n, b) => n + PRICES[b.plan], 0)), t('মাসিক আয়', 'Monthly revenue', 'मासिक आमदनी')], [number(tenants.length), t('মোট ব্যবসা', 'Businesses', 'व्यवसाय')], [number(paying.length), t('টাকা দিচ্ছে', 'Paying', 'पैसे दे रहे हैं')], [number(tenants.filter(b => b.requested_plan).length), t('প্ল্যানের অনুরোধ', 'Plan requests', 'प्लान के अनुरोध')]]} />
        <p className="muted">{t('টাকা হাতে পেলে তবেই "১ মাস চালু" টেপো। কাস্টমার বা কর্মচারীর তথ্য এখানে দেখা যায় না।', 'Press "Turn on 1 month" only after the money arrives. Customer and employee details are not shown here.', 'पैसे मिलने के बाद ही "1 महीना चालू" दबाएँ। ग्राहकों या कर्मचारियों की जानकारी यहाँ नहीं दिखती।')}</p>
        <ul className="list">{tenants.map(b => <li key={b.id} className="padded stack">
          <div className="row between"><span><b>{b.name}</b><br /><span className="muted">{[b.owner, b.email, b.phone].filter(Boolean).join(', ')}<br />{t(`${longDate(b.joined)} থেকে, ${number(b.quotations)}টা কোটেশন, ${number(b.employees)} জন কর্মচারী`, `Since ${longDate(b.joined)}, quotations: ${b.quotations}, employees: ${b.employees}`, `${longDate(b.joined)} से, कोटेशन: ${number(b.quotations)}, कर्मचारी: ${number(b.employees)}`)}</span></span>
            <span className="end">{paying.includes(b) ? <><span className="tag confirmed">{names[b.plan].name}</span><br /><span className="muted">{b.plan_until && longDate(b.plan_until)}</span></> : b.effective === 'business' ? <><span className="tag">{t('ট্রায়াল', 'Trial', 'ट्रायल')}</span><br /><span className="muted">{longDate(b.trial_until)}</span></> : <span className="tag">{names.free.name}</span>}</span></div>
          {b.requested_plan && <p className="warning">{t(`${names[b.requested_plan].name} প্ল্যান চেয়েছে।`, `Asked for the ${names[b.requested_plan].name} plan.`, `${names[b.requested_plan].name} प्लान माँगा है।`)}</p>}
          <div className="row">{(['pro', 'business'] as const).map(p => <ActionButton key={p} label={t(`${names[p].name}: ১ মাস চালু`, `${names[p].name}: turn on 1 month`, `${names[p].name}: 1 महीना चालू`)} confirm={t(`${money(PRICES[p])} পেয়েছ?`, `Received ${money(PRICES[p])}?`, `${money(PRICES[p])} मिल गए?`)} action={setPlanAction.bind(null, b.id, p)} />)}
            {b.plan !== 'free' && <ActionButton className="button danger" label={t('প্ল্যান বন্ধ', 'End plan', 'प्लान बंद करें')} confirm={t('এখনই বন্ধ হবে।', 'It ends now.', 'यह अभी बंद हो जाएगा।')} action={setPlanAction.bind(null, b.id, 'free')} />}
            <ActionButton label={t('পাসওয়ার্ড লিঙ্ক', 'Password link', 'पासवर्ड लिंक')} action={ownerResetLinkAction.bind(null, b.id)} /></div>
        </li>)}</ul>
      </main>
    </>
  )
}
