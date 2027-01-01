'use client'
import Link from 'next/link'
import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from 'react'
import { EVENT_TYPES, SLOTS } from '../../../lib/i18n.ts'
import { toAsciiDigits } from '../../../lib/input.ts'
import { totals, type Item } from '../../../lib/money.ts'
import { parseOrder } from '../../../lib/parse.ts'
import { Icon } from '../../ui/icons.tsx'
import { useI18n } from '../../ui/language.tsx'
import { Message, type FormAction } from '../../ui/forms.tsx'

type Line = { key: number; name: string; quantity: string; rate: string; per_plate: boolean }
export type Draft = { customer: string; event_type: string; event_date: string; slot: string; guests: string; venue: string; discount: string; discount_is_percent: boolean; advance: string; terms: string }
type Props = { action: FormAction; draft: Draft; items: Item[]; customers: { id: string; name: string }[]; menu: { id: string; name: string; rate: number; per_plate: boolean }[]; isNew: boolean; back: string }

type Recognition = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void }
const recognition = () => (window as unknown as Record<string, (new () => Recognition) | undefined>).SpeechRecognition ?? (window as unknown as Record<string, (new () => Recognition) | undefined>).webkitSpeechRecognition

const number = (s: string) => Number(toAsciiDigits(s).replace(/[,₹\s]/g, '')) || 0
let nextKey = 0
const line = (i: Item): Line => ({ key: nextKey++, name: i.name, quantity: String(i.quantity), rate: String(i.rate), per_plate: i.per_plate })

export function QuotationEditor({ action, draft, items, customers, menu, isNew, back }: Props) {
  const i = useI18n(), { t, money } = i
  const [state, run, busy] = useActionState(action, {})
  const [d, setDraft] = useState(draft), [lines, setLines] = useState(() => items.map((item, key) => ({ ...line(item), key: -1 - key })))
  const [order, setOrder] = useState(''), [found, setFound] = useState<number | null>(null)
  const set = (change: Partial<Draft>) => setDraft(old => ({ ...old, ...change }))
  const setLine = (key: number, change: Partial<Line>) => setLines(old => old.map(l => l.key === key ? { ...l, ...change } : l))
  const setGuests = (guests: string) => { set({ guests }); if (number(guests)) setLines(old => old.map(l => l.per_plate ? { ...l, quantity: String(number(guests)) } : l)) }
  const sum = totals(lines.map(l => ({ quantity: number(l.quantity), rate: number(l.rate) })), number(d.discount), d.discount_is_percent)

  function read(text = order) {
    const o = parseOrder(text, menu, { plate: t('খাবারের প্লেট', 'Food plate', 'खाने की प्लेट'), other: t('অন্যান্য', 'Other', 'अन्य') })
    set({
      ...(o.type && { event_type: o.type }), ...(o.date && { event_date: o.date }), ...(o.slot && { slot: o.slot }), ...(o.guests && { guests: String(o.guests) }),
      ...(o.discount !== undefined && { discount: String(o.discount), discount_is_percent: !!o.discountIsPercent }), ...(o.advance !== undefined && { advance: String(o.advance) }),
    })
    if (o.items.length) setLines(o.items.map(line))
    setFound(o.items.length)
  }

  const field = (name: keyof Draft, label: ReactNode, props: React.InputHTMLAttributes<HTMLInputElement> = {}) =>
    <label><span>{label}</span><input name={name} value={String(d[name])} autoComplete="off" onChange={e => name === 'guests' ? setGuests(e.target.value) : set({ [name]: e.target.value })} {...props} /></label>
  const choice = (name: 'event_type' | 'slot', label: string, options: Record<string, string>) =>
    <label><span>{label}</span><select name={name} value={d[name]} onChange={e => set({ [name]: e.target.value })}>{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>

  return (
    <>
      {isNew && <section className="panel">
        <h2>{t('অর্ডারটা বলো বা লেখো', 'Say or type the order', 'ऑर्डर बोलें या लिखें')}</h2>
        <textarea className="order" rows={3} value={order} onChange={e => setOrder(e.target.value)} aria-label={t('অর্ডার', 'Order', 'ऑर्डर')}
          placeholder={t('২০০ লোকের বিয়েবাড়ি ২০ ফেব্রুয়ারি রাতে, প্লেট ৪৫০ টাকা, ডেকোরেশন ৩০ হাজার, ৫% ছাড়, অগ্রিম ২০ হাজার', 'Wedding for 200 guests on 20 Feb dinner, plate 450, decoration 30000, 5% discount, advance 20000', '200 लोगों की शादी, 20 फ़रवरी रात, प्लेट 450 रुपये, डेकोरेशन 30 हज़ार, 5% छूट, एडवांस 20 हज़ार')} />
        <div className="row"><button type="button" className="button green" disabled={!order.trim()} onClick={() => read()}>{t('কোটেশন বানাও', 'Make quotation', 'कोटेशन बनाएँ')}</button><Mic onText={setOrder} onDone={text => { setOrder(text); read(text) }} /></div>
        {found !== null && <p className={found ? 'saved' : 'error'} role="status">{found ? t(`${i.number(found)}টা জিনিস আলাদা হয়েছে। নিচে মিলিয়ে নাও।`, `Items found: ${found}. Check them below.`, `${i.number(found)} चीज़ें मिलीं। नीचे जाँच लें।`) : t('দাম বুঝতে পারিনি। "ডেকোরেশন ৩০ হাজার"-এর মতো করে লেখো।', 'No prices found. Write it like "decoration 30000".', 'दाम समझ नहीं आए। "डेकोरेशन 30 हज़ार" की तरह लिखें।')}</p>}
      </section>}
      <form className="editor" onSubmit={e => { e.preventDefault(); const form = new FormData(e.currentTarget); startTransition(() => run(form)) }}>
        <div className="grid">
          <label className="full"><span>{t('কাস্টমার', 'Customer', 'ग्राहक')}</span><select name="customer" required value={d.customer} onChange={e => set({ customer: e.target.value })}>
            <option value="">{t('বেছে নাও', 'Choose', 'चुनें')}</option><option value="new">{t('+ নতুন কাস্টমার', '+ New customer', '+ नया ग्राहक')}</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          {d.customer === 'new' && <><label><span>{t('কাস্টমারের নাম', 'Customer’s name', 'ग्राहक का नाम')}</span><input name="new_name" required autoComplete="off" /></label><label><span>{t('ফোন', 'Phone', 'फ़ोन')}</span><input name="new_phone" type="tel" autoComplete="off" /></label></>}
          {choice('event_type', t('অনুষ্ঠান', 'Event', 'कार्यक्रम'), i.options(EVENT_TYPES))}
          {field('event_date', t('তারিখ', 'Date', 'तारीख़'), { type: 'date', required: true })}
          {choice('slot', t('সময়', 'Time', 'समय'), i.options(SLOTS))}
          {field('guests', t('অতিথি', 'Guests', 'मेहमान'), { inputMode: 'numeric', required: true })}
          {field('venue', t('জায়গা', 'Venue', 'जगह'))}
        </div>
        <section>
          <h2>{t('কী কী থাকবে', 'Items', 'क्या-क्या रहेगा')}</h2>
          {lines.map(l => (
            <div className="line" key={l.key}>
              <input name="item_name" value={l.name} onChange={e => setLine(l.key, { name: e.target.value })} aria-label={t('বিবরণ', 'Item', 'विवरण')} placeholder={t('বিবরণ', 'Item', 'विवरण')} />
              <input name="item_quantity" value={l.quantity} inputMode="decimal" onChange={e => setLine(l.key, { quantity: e.target.value, per_plate: false })} aria-label={t('সংখ্যা', 'Quantity', 'संख्या')} />
              <input name="item_rate" value={l.rate} inputMode="decimal" onChange={e => setLine(l.key, { rate: e.target.value })} aria-label={t('দর', 'Rate', 'रेट')} />
              <input name="item_per_plate" type="hidden" value={l.per_plate ? '1' : '0'} />
              <b className="number">{money(number(l.quantity) * number(l.rate))}</b>
              <button type="button" className="remove" onClick={() => setLines(old => old.filter(x => x.key !== l.key))} aria-label={t(`${l.name} বাদ দাও`, `Remove ${l.name}`, `${l.name} हटाएँ`)}><Icon name="close" /></button>
            </div>
          ))}
          <div className="chips"><button type="button" onClick={() => setLines(old => [...old, line({ name: '', quantity: 1, rate: 0, per_plate: false })])}>{t('+ ফাঁকা লাইন', '+ Blank line', '+ ख़ाली लाइन')}</button>
            {menu.map(m => <button type="button" key={m.id} onClick={() => setLines(old => [...old, line({ name: m.name, rate: m.rate, per_plate: m.per_plate, quantity: m.per_plate ? number(d.guests) || 1 : 1 })])}>+ {m.name}</button>)}</div>
        </section>
        <div className="grid">
          {field('discount', t('ছাড়', 'Discount', 'छूट'), { inputMode: 'decimal' })}
          <label><span>{t('ছাড়ের ধরন', 'Discount type', 'छूट का तरीक़ा')}</span><select name="discount_is_percent" value={d.discount_is_percent ? '1' : '0'} onChange={e => set({ discount_is_percent: e.target.value === '1' })}><option value="0">{t('টাকা', 'Rupees', 'रुपये')}</option><option value="1">{t('শতাংশ', 'Percent', 'प्रतिशत')}</option></select></label>
          {field('advance', t('অগ্রিম চাই', 'Advance', 'एडवांस'), { inputMode: 'decimal' })}
          <label className="full"><span>{t('শর্ত', 'Terms', 'शर्तें')}</span><textarea name="terms" rows={3} value={d.terms} onChange={e => set({ terms: e.target.value })} /></label>
        </div>
        <div className="sum">
          {sum.discount > 0 && <><p><span>{t('মোট', 'Subtotal', 'जोड़')}</span><span className="number">{money(sum.subtotal)}</span></p><p><span>{t('ছাড়', 'Discount', 'छूट')}</span><span className="number">− {money(sum.discount)}</span></p></>}
          <p className="big"><span>{t('সর্বমোট', 'Total', 'कुल रकम')}</span><span className="number">{money(sum.total)}</span></p>
        </div>
        <Message state={state} />
        <div className="row"><button className="button primary" disabled={busy}>{busy ? t('একটু দাঁড়াও…', 'Please wait…', 'ज़रा रुकें…') : t('সেভ করো', 'Save', 'सेव करें')}</button><Link className="button" href={back}>{t('বাদ দাও', 'Discard', 'रहने दें')}</Link></div>
      </form>
    </>
  )
}

function Mic({ onText, onDone }: { onText: (text: string) => void; onDone: (text: string) => void }) {
  const { t, lang } = useI18n(), [ready, setReady] = useState(false), [on, setOn] = useState(false), [failed, setFailed] = useState(false), active = useRef<Recognition | null>(null)
  useEffect(() => { setReady(!!recognition()); return () => active.current?.stop() }, [])
  if (!ready) return <span className="muted">{t('কিবোর্ডের মাইক টিপেও বলতে পারো।', 'You can also use the keyboard’s mic.', 'आप कीबोर्ड के माइक से भी बोल सकते हैं।')}</span>
  function start() {
    const r = new (recognition()!)()
    let text = ''
    Object.assign(r, { lang: `${lang}-IN`, interimResults: true, continuous: true })
    r.onresult = e => { text = Array.from(e.results, part => part[0].transcript).join(' '); onText(text) }
    r.onerror = () => setFailed(true)
    r.onend = () => { setOn(false); active.current = null; if (text.trim()) onDone(text) }
    active.current = r
    setFailed(false)
    setOn(true)
    r.start()
  }
  return <><button type="button" className="button" aria-pressed={on} onClick={() => on ? active.current?.stop() : start()}><Icon name="mic" />{on ? t('শেষ করো', 'Finish', 'पूरा हुआ') : t('বলো', 'Speak', 'बोलें')}</button>{failed && <span className="muted">{t('মাইক কাজ করছে না, লিখে দাও।', 'The mic is not working, please type.', 'माइक काम नहीं कर रहा, कृपया लिखें।')}</span>}</>
}
