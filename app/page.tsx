import Link from 'next/link'
import { planDetails, TRIAL_DAYS, type Plan } from '../lib/plans.ts'
import { currentSession, getI18n } from '../lib/session.ts'
import './landing.css'
import { TryOrder } from './try.tsx'
import { LanguageButton } from './ui/language-button.tsx'
import { Leaf } from './ui/leaf.tsx'
import { ProfitBar } from './ui/parts.tsx'
import { Plans } from './ui/plans.tsx'

export default async function Landing() {
  const session = await currentSession(), i = await getI18n(), { t, number, money } = i, names = planDetails(i)
  const start = session ? { href: '/home', text: t('অ্যাপে যাও', 'Open the app') } : { href: '/signup', text: t('ফ্রি শুরু করো', 'Start free') }
  const steps = [
    { title: t('কোটেশন পাঠাও', 'Send the quotation'), text: t('বলো বা লেখো। লোগোসহ কোটেশন হোয়াটসঅ্যাপে পাঠাও বা PDF করো।', 'Say it or type it. Send it on WhatsApp or save a PDF with your logo.'),
      show: <p className="bubble">{t('রায় পরিবার, বিয়ে', 'Roy family, wedding')}<br /><b>{t('সর্বমোট', 'Total')}: {money(160000)}</b></p> },
    { title: t('কাস্টমার রাজি? পাকা করো', 'Customer agrees? Confirm it'), text: t('এক টিপে সেটা অনুষ্ঠান হয়ে যায়। কত অগ্রিম পেলে, কত বাকি, লেখা থাকে।', 'One tap turns it into an event. Advances and dues are kept for you.'),
      show: <dl><div><dt>{t('অগ্রিম পেয়েছ', 'Advance received')}</dt><dd>{money(50000)}</dd></div><div><dt>{t('বাকি', 'Due')}</dt><dd className="bad">{money(110000)}</dd></div></dl> },
    { title: t('লোক ঠিক করো', 'Assign your people'), text: t('কে কোথায় যাবে ঠিক করো। একজনকে দুই জায়গায় দিলে সতর্ক করবে।', 'Choose who goes where. You get a warning if someone is double-booked.'),
      show: <ul><li>{t('বাপি, রাঁধুনি', 'Bapi, cook')}<span className="tag confirmed">{t('আছে', 'On duty')}</span></li><li>{t('শেফালি, হেল্পার', 'Shefali, helper')}<span className="tag confirmed">{t('আছে', 'On duty')}</span></li><li>{t('রতন, রাঁধুনি', 'Ratan, cook')}<span className="tag cancelled">{t('অন্য অনুষ্ঠানে', 'Busy')}</span></li></ul> },
    { title: t('লাভ দেখো', 'See the profit'), text: t('বাজার, মজুরি আর অন্য খরচ বাদ দিয়ে কত থাকল, অনুষ্ঠান ধরে দেখো।', 'See what each event leaves after groceries, wages and other costs.'),
      show: <ProfitBar i={i} money={{ total: 160000, expenses: 92000, wages: 6500, profit: 61500 }} /> },
  ]
  const roles = [
    [t('মালিক', 'Owner'), t('সবকিছু: কাস্টমার, কোটেশন, কর্মচারী, মজুরি আর লাভ', 'Everything: customers, quotations, employees, wages and profit')],
    [t('ম্যানেজার', 'Manager'), t('কোটেশন, ডিউটি আর হাজিরা। মজুরি বা লাভ দেখতে পায় না।', 'Quotations, duties and attendance. Wages and profit stay hidden.')],
    [t('কর্মচারী', 'Employee'), t('নিজের ডিউটি, হাজিরা আর পাওনা, নিজের ফোনেই', 'Their own duties, attendance and pay, on their own phone')],
  ]
  const questions = [
    [t('কম্পিউটার লাগবে?', 'Do I need a computer?'), t('না। ফোনের ব্রাউজারেই সব চলে। কম্পিউটারেও একই অ্যাকাউন্ট দিয়ে ঢুকতে পারবে।', 'No. Everything runs in your phone’s browser. The same login works on a computer too.')],
    [t(`${number(TRIAL_DAYS)} দিন পরে কী হবে?`, `What happens after ${TRIAL_DAYS} days?`), t(`প্ল্যান না নিলে ${names.free.name} প্ল্যানে চলে যাবে। তোমার তথ্য থেকে যাবে, নিজে থেকে টাকা কাটবে না।`, `Without a plan you move to ${names.free.name}. Your data stays, and nothing is charged by itself.`)],
    [t('অন্য ক্যাটারার কি আমার তথ্য দেখতে পাবে?', 'Can another caterer see my data?'), t('না। প্রতিটা ব্যবসার তথ্য আলাদা রাখা হয়, আর নিজের টিমের লগইন তুমিই দাও আর বন্ধ করো।', 'No. Each business is kept separate, and you alone give and remove your team’s logins.')],
    [t('ইংরেজিতে চলবে?', 'Does it work in English?'), t('হ্যাঁ। ওপরের বোতাম টিপে ভাষা বদলাও। অর্ডার বাংলা, ইংরেজি বা মিশিয়ে লিখলেও বোঝে।', 'Yes. Switch with the button at the top. Orders can be in Bengali, English or a mix.')],
  ]
  return (
    <div className="landing">
      <header className="top"><Link className="brand" href="/">{t('ঝটপট', 'Jhotpot')}</Link><span /><LanguageButton i={i} /><Link className="button" href={session ? '/home' : '/login'}>{session ? t('অ্যাপ', 'App') : t('লগইন', 'Log in')}</Link></header>
      <section className="opening">
        <div className="inside">
          <div className="pitch"><h1>{t('অর্ডারটা বলো, কোটেশন তৈরি', 'Say the order, the quotation is ready')}</h1>
            <p>{t('ক্যাটারিং ব্যবসার কোটেশন, কাস্টমার, কর্মচারী আর লাভের হিসেব এক জায়গায়।', 'Quotations, customers, employees and profit for your catering business, in one place.')}</p>
            <div className="row"><Link className="button primary" href={start.href}>{start.text}</Link>{!session && <small>{t(`${number(TRIAL_DAYS)} দিন সব ফ্রি, কার্ড লাগবে না`, `${TRIAL_DAYS} days free, no card needed`)}</small>}</div></div>
          <Leaf label={t('কলাপাতায় সাজানো খাবার', 'Food served on a banana leaf')} />
        </div>
        <div className="inside"><TryOrder /></div>
      </section>
      <section className="inside band"><h2>{t('প্রথম ফোন থেকে শেষ হিসেব', 'From the first call to the final account')}</h2>
        <ol className="steps">{steps.map(s => <li key={s.title}><div className="show">{s.show}</div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol><p className="muted">{t('ছবির নাম আর টাকা নমুনা।', 'Names and amounts shown are samples.')}</p></section>
      <section className="roles"><div className="inside band"><h2>{t('যার যতটুকু দরকার, সে ততটুকুই দেখে', 'Everyone sees only what they need')}</h2><dl>{roles.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}</dl></div></section>
      <section className="inside band" id="price"><h2>{t('সোজা দাম', 'Simple prices')}</h2><Plans i={i} action={(p: Plan) => <Link className={p === 'business' ? 'button primary' : 'button'} href={start.href}>{start.text}</Link>} /></section>
      <section className="inside band questions"><h2>{t('যা সবাই জানতে চায়', 'Common questions')}</h2><div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
      <footer><div className="inside"><h2>{t('পরের অর্ডারটা এখানেই বানাও', 'Make your next quotation here')}</h2><Link className="button primary" href={start.href}>{start.text}</Link></div></footer>
    </div>
  )
}
