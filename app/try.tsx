'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { EVENT_TYPES, SLOTS } from '../lib/i18n.ts'
import { totals } from '../lib/money.ts'
import { parseOrder } from '../lib/parse.ts'
import { useI18n } from './ui/language.tsx'

/** The real order reader, on the homepage. Nothing typed here leaves the browser. */
export function TryOrder() {
  const i = useI18n(), { t, number, money } = i
  const samples = [
    [t('বিয়েবাড়ি', 'Wedding', 'शादी'), t('২০০ লোকের বিয়েবাড়ি ২০ ফেব্রুয়ারি রাতে, প্লেট ৪৫০ টাকা, ডেকোরেশন ৩০ হাজার, ৫% ছাড়, অগ্রিম ২০ হাজার', 'Wedding for 200 guests on 20 Feb dinner, plate 450, decoration 30000, 5% discount, advance 20000', '200 लोगों की शादी, 20 फ़रवरी रात, प्लेट 450 रुपये, डेकोरेशन 30 हज़ार, 5% छूट, एडवांस 20 हज़ार')],
    [t('জন্মদিন', 'Birthday', 'जन्मदिन'), t('৬০ জনের জন্মদিন, নন-ভেজ প্লেট ৪৫০ টাকা, চেয়ার ৬০টা ১০ টাকা করে, বেলুন সাজানো ৫ হাজার', 'Birthday for 60 guests, non-veg plate 450, 60 chairs at 10 each, balloon decoration 5000', '60 लोगों का जन्मदिन, नॉन-वेज प्लेट 450 रुपये, 60 कुर्सी 10 रुपये प्रत्येक, गुब्बारे की सजावट 5 हज़ार')],
    [t('অফিস', 'Office', 'ऑफ़िस'), t('৮০ জনের অফিস লাঞ্চ, দুপুরে, ভেজ প্লেট ৩২০ টাকা, জলের বোতল ৮০টা ১০ টাকা করে', 'Corporate lunch for 80 people, veg plate 320, 80 water bottles at 10 each', '80 लोगों का ऑफ़िस लंच, वेज प्लेट 320 रुपये, 80 पानी की बोतल 10 रुपये प्रत्येक')],
  ]
  const [text, setText] = useState(samples[0][1])
  const o = useMemo(() => parseOrder(text, [], { plate: t('খাবারের প্লেট', 'Food plate', 'खाने की प्लेट'), other: t('অন্যান্য', 'Other', 'अन्य') }), [text, t])
  const sum = totals(o.items, o.discount ?? 0, !!o.discountIsPercent)
  const about = [o.type && i.label(EVENT_TYPES, o.type), o.guests && i.guests(o.guests), o.date && i.date(o.date), o.slot && i.label(SLOTS, o.slot)].filter(Boolean).join(', ')
  return (
    <div className="try">
      <div className="ask-order">
        <label htmlFor="order">{t('একটা অর্ডার লিখে দেখো', 'Type an order and see', 'एक ऑर्डर लिखकर देखें')}</label>
        <textarea id="order" rows={5} value={text} onChange={e => setText(e.target.value)} maxLength={600} />
        <div className="chips">{samples.map(([name, sample]) => <button type="button" key={name} aria-pressed={sample === text} onClick={() => setText(sample)}>{name}</button>)}</div>
      </div>
      <div className="paper" aria-live="polite">
        <header><b className="letter">{t('তো', 'Y', 'आ')}</b><div><h2>{t('তোমার ব্যবসা', 'Your business', 'आपका व्यवसाय')}</h2><p>{about || t('কোটেশন', 'Quotation', 'कोटेशन')}</p></div></header>
        <div className="body">
          {o.items.length ? <table><tbody>{o.items.map((x, n) => <tr key={n}><td>{x.name}</td><td>{number(x.quantity)} × {number(x.rate)}</td><td>{money(x.quantity * x.rate)}</td></tr>)}</tbody></table> : <p>{t('জিনিস আর দাম লেখো, যেমন "ডেকোরেশন ৩০ হাজার"।', 'Write an item and its price, such as "decoration 30000".', 'चीज़ और उसका दाम लिखें, जैसे "डेकोरेशन 30 हज़ार"।')}</p>}
          <div className="sum">{sum.discount > 0 && <p><span>{t('ছাড়', 'Discount', 'छूट')}</span><span className="number">− {money(sum.discount)}</span></p>}<p className="big"><span>{t('সর্বমোট', 'Total', 'कुल रकम')}</span><span className="number">{money(sum.total)}</span></p>{!!o.advance && <p><span>{t('অগ্রিম', 'Advance', 'एडवांस')}</span><span className="number">{money(o.advance)}</span></p>}</div>
          <Link className="button primary" href="/signup">{t('নিজের নামে বানাও', 'Make it in your name', 'अपने नाम से बनाएँ')}</Link>
        </div>
      </div>
    </div>
  )
}
