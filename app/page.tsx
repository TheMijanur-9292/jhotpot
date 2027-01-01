import Link from 'next/link'
import { planDetails, TRIAL_DAYS, type Plan } from '../lib/plans.ts'
import { currentSession, getI18n } from '../lib/session.ts'
import './landing.css'
import { TryOrder } from './try.tsx'
import { LanguageSelect } from './ui/language-select.tsx'
import { Leaf } from './ui/leaf.tsx'
import { ProfitBar } from './ui/parts.tsx'
import { Plans } from './ui/plans.tsx'

export default async function Landing() {
  const session = await currentSession(), i = await getI18n(), { t, number, money } = i, names = planDetails(i)
  const start = session ? { href: '/home', text: t('অ্যাপে যাও', 'Open the app', 'ऐप खोलें') } : { href: '/signup', text: t('ফ্রি শুরু করো', 'Start free', 'फ़्री शुरू करें') }
  const steps = [
    { title: t('কোটেশন পাঠাও', 'Send the quotation', 'कोटेशन भेजें'), text: t('বলো বা লেখো। লোগোসহ কোটেশন হোয়াটসঅ্যাপে পাঠাও বা PDF করো।', 'Say it or type it. Send it on WhatsApp or save a PDF with your logo.', 'बोलें या लिखें। लोगो वाला कोटेशन WhatsApp पर भेजें या PDF बनाएँ।'),
      show: <p className="bubble">{t('রায় পরিবার, বিয়ে', 'Roy family, wedding', 'रॉय परिवार, शादी')}<br /><b>{t('সর্বমোট', 'Total', 'कुल रकम')}: {money(160000)}</b></p> },
    { title: t('কাস্টমার রাজি? পাকা করো', 'Customer agrees? Confirm it', 'ग्राहक राज़ी? पक्का करें'), text: t('এক টিপে সেটা অনুষ্ঠান হয়ে যায়। কত অগ্রিম পেলে, কত বাকি, লেখা থাকে।', 'One tap turns it into an event. Advances and dues are kept for you.', 'एक टैप में वह कार्यक्रम बन जाता है। कितना एडवांस मिला और कितना बाक़ी है, सब दर्ज रहता है।'),
      show: <dl><div><dt>{t('অগ্রিম পেয়েছ', 'Advance received', 'एडवांस मिला')}</dt><dd>{money(50000)}</dd></div><div><dt>{t('বাকি', 'Due', 'बाक़ी')}</dt><dd className="bad">{money(110000)}</dd></div></dl> },
    { title: t('লোক ঠিক করো', 'Assign your people', 'अपने लोग लगाएँ'), text: t('কে কোথায় যাবে ঠিক করো। একজনকে দুই জায়গায় দিলে সতর্ক করবে।', 'Choose who goes where. You get a warning if someone is double-booked.', 'तय करें कि कौन कहाँ जाएगा। किसी को एक ही समय दो जगह लगाने पर चेतावनी मिलती है।'),
      show: <ul><li>{t('বাপি, রাঁধুনি', 'Bapi, cook', 'बापी, रसोइया')}<span className="tag confirmed">{t('আছে', 'On duty', 'ड्यूटी पर')}</span></li><li>{t('শেফালি, হেল্পার', 'Shefali, helper', 'शेफाली, हेल्पर')}<span className="tag confirmed">{t('আছে', 'On duty', 'ड्यूटी पर')}</span></li><li>{t('রতন, রাঁধুনি', 'Ratan, cook', 'रतन, रसोइया')}<span className="tag cancelled">{t('অন্য অনুষ্ঠানে', 'Busy', 'व्यस्त')}</span></li></ul> },
    { title: t('লাভ দেখো', 'See the profit', 'मुनाफ़ा देखें'), text: t('বাজার, মজুরি আর অন্য খরচ বাদ দিয়ে কত থাকল, অনুষ্ঠান ধরে দেখো।', 'See what each event leaves after groceries, wages and other costs.', 'राशन, मज़दूरी और बाक़ी ख़र्च निकालकर हर कार्यक्रम में कितना बचा, देखें।'),
      show: <ProfitBar i={i} money={{ total: 160000, expenses: 92000, wages: 6500, profit: 61500 }} /> },
  ]
  const roles = [
    [t('মালিক', 'Owner', 'मालिक'), t('সবকিছু: কাস্টমার, কোটেশন, কর্মচারী, মজুরি আর লাভ', 'Everything: customers, quotations, employees, wages and profit', 'सब कुछ: ग्राहक, कोटेशन, कर्मचारी, मज़दूरी और मुनाफ़ा')],
    [t('ম্যানেজার', 'Manager', 'मैनेजर'), t('কোটেশন, ডিউটি আর হাজিরা। মজুরি বা লাভ দেখতে পায় না।', 'Quotations, duties and attendance. Wages and profit stay hidden.', 'कोटेशन, ड्यूटी और हाज़िरी। मज़दूरी और मुनाफ़ा नहीं दिखता।')],
    [t('কর্মচারী', 'Employee', 'कर्मचारी'), t('নিজের ডিউটি, হাজিরা আর পাওনা, নিজের ফোনেই', 'Their own duties, attendance and pay, on their own phone', 'अपनी ड्यूटी, हाज़िरी और कमाई, अपने ही फ़ोन पर')],
  ]
  const questions = [
    [t('কম্পিউটার লাগবে?', 'Do I need a computer?', 'क्या कंप्यूटर ज़रूरी है?'), t('না। ফোনের ব্রাউজারেই সব চলে। কম্পিউটারেও একই অ্যাকাউন্ট দিয়ে ঢুকতে পারবে।', 'No. Everything runs in your phone’s browser. The same login works on a computer too.', 'नहीं। सब कुछ फ़ोन के ब्राउज़र में चलता है। कंप्यूटर पर भी वही लॉगिन काम करता है।')],
    [t(`${number(TRIAL_DAYS)} দিন পরে কী হবে?`, `What happens after ${TRIAL_DAYS} days?`, `${number(TRIAL_DAYS)} दिन बाद क्या होगा?`), t(`প্ল্যান না নিলে ${names.free.name} প্ল্যানে চলে যাবে। তোমার তথ্য থেকে যাবে, নিজে থেকে টাকা কাটবে না।`, `Without a plan you move to ${names.free.name}. Your data stays, and nothing is charged by itself.`, `प्लान न लेने पर आप ${names.free.name} प्लान में चले जाएँगे। आपकी जानकारी बनी रहेगी और अपने आप कोई पैसा नहीं कटेगा।`)],
    [t('অন্য ক্যাটারার কি আমার তথ্য দেখতে পাবে?', 'Can another caterer see my data?', 'क्या दूसरा कैटरर मेरी जानकारी देख सकता है?'), t('না। প্রতিটা ব্যবসার তথ্য আলাদা রাখা হয়, আর নিজের টিমের লগইন তুমিই দাও আর বন্ধ করো।', 'No. Each business is kept separate, and you alone give and remove your team’s logins.', 'नहीं। हर व्यवसाय की जानकारी अलग रखी जाती है, और अपनी टीम के लॉगिन आप ही देते और बंद करते हैं।')],
    [t('কোন কোন ভাষায় চলবে?', 'Which languages does it support?', 'कौन-कौन सी भाषाएँ चलती हैं?'), t('ইংরেজি, বাংলা আর হিন্দি। ওপরের মেনু থেকে ভাষা বদলাও। অর্ডার যেকোনো ভাষায় বা মিশিয়ে লিখলেও বোঝে।', 'English, Bengali and Hindi. Switch from the menu at the top. Orders can be in any of them, or a mix.', 'अंग्रेज़ी, बांग्ला और हिंदी। ऊपर दिए मेनू से भाषा बदलें। ऑर्डर इनमें से किसी भी भाषा में या मिलाकर लिख सकते हैं।')],
  ]
  return (
    <div className="landing">
      <header className="top"><Link className="brand" href="/">{t('ঝটপট', 'Jhotpot', 'झटपट')}</Link><span /><LanguageSelect /><Link className="button" href={session ? '/home' : '/login'}>{session ? t('অ্যাপ', 'App', 'ऐप') : t('লগইন', 'Log in', 'लॉगिन')}</Link></header>
      <section className="opening">
        <div className="inside">
          <div className="pitch"><h1>{t('অর্ডারটা বলো, কোটেশন তৈরি', 'Say the order, the quotation is ready', 'ऑर्डर बोलिए, कोटेशन तैयार')}</h1>
            <p>{t('ক্যাটারিং ব্যবসার কোটেশন, কাস্টমার, কর্মচারী আর লাভের হিসেব এক জায়গায়।', 'Quotations, customers, employees and profit for your catering business, in one place.', 'आपके कैटरिंग व्यवसाय के कोटेशन, ग्राहक, कर्मचारी और मुनाफ़ा, एक ही जगह।')}</p>
            <div className="row"><Link className="button primary" href={start.href}>{start.text}</Link>{!session && <small>{t(`${number(TRIAL_DAYS)} দিন সব ফ্রি, কার্ড লাগবে না`, `${TRIAL_DAYS} days free, no card needed`, `${number(TRIAL_DAYS)} दिन फ़्री, कार्ड की ज़रूरत नहीं`)}</small>}</div></div>
          <Leaf label={t('কলাপাতায় সাজানো খাবার', 'Food served on a banana leaf', 'केले के पत्ते पर परोसा खाना')} />
        </div>
        <div className="inside"><TryOrder key={i.lang} /></div>
      </section>
      <section className="inside band"><h2>{t('প্রথম ফোন থেকে শেষ হিসেব', 'From the first call to the final account', 'पहले फ़ोन से आख़िरी हिसाब तक')}</h2>
        <ol className="steps">{steps.map(s => <li key={s.title}><div className="show">{s.show}</div><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol><p className="muted">{t('ছবির নাম আর টাকা নমুনা।', 'Names and amounts shown are samples.', 'दिखाए गए नाम और रकम नमूने हैं।')}</p></section>
      <section className="roles"><div className="inside band"><h2>{t('যার যতটুকু দরকার, সে ততটুকুই দেখে', 'Everyone sees only what they need', 'जिसे जितना चाहिए, उसे उतना ही दिखे')}</h2><dl>{roles.map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}</dl></div></section>
      <section className="inside band" id="price"><h2>{t('সোজা দাম', 'Simple prices', 'सीधे-सादे दाम')}</h2><Plans i={i} action={(p: Plan) => <Link className={p === 'business' ? 'button primary' : 'button'} href={start.href}>{start.text}</Link>} /></section>
      <section className="inside band questions"><h2>{t('যা সবাই জানতে চায়', 'Common questions', 'आम सवाल')}</h2><div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
      <footer><div className="inside"><h2>{t('পরের অর্ডারটা এখানেই বানাও', 'Make your next quotation here', 'अगला कोटेशन यहीं बनाएँ')}</h2><Link className="button primary" href={start.href}>{start.text}</Link></div></footer>
    </div>
  )
}
