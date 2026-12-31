// Turns a spoken or typed order into a quotation, in Bengali, English or a mix:
// "২০০ লোকের বিয়েবাড়ি, প্লেট ৪৫০ টাকা, ডেকোরেশন ৩০ হাজার, অগ্রিম ২০ হাজার"
import { toAsciiDigits } from './input.ts'
import type { Item } from './money.ts'
import { today, type EVENT_TYPES, type SLOTS } from './i18n.ts'

export type Order = {
  items: Item[]; guests?: number; date?: string; type?: keyof typeof EVENT_TYPES; slot?: keyof typeof SLOTS
  discount?: number; discountIsPercent?: boolean; advance?: number
}
type MenuEntry = { name: string; rate: number; per_plate: boolean }

const clean = (s: string) => s.normalize('NFC').toLowerCase()
const re = (source: string, flags = 'i') => new RegExp(source.normalize('NFC'), flags)

const UNIT = '\\s*(হাজার|hajar|hazar|thousand|k(?![a-z])|লাখ|লক্ষ|lakh|lac)?'
const RUPEES = '\\s*(?:টাকা|taka|rs\\.?|₹|rupees)?'
const PIECE = 'টা(?!কা)|টি|খানা|ta(?![a-z])|ti(?![a-z])|pcs|piece|x|×|প্লেট|plate'
const PLATE = re('প্লেট|plate|থালা|thala')
const MONTHS = [['জানু', 'jan'], ['ফেব', 'feb'], ['মার্চ', 'mar'], ['এপ্রি', 'apr'], ['মে', 'may'], ['জুন', 'jun'], ['জুল', 'jul'], ['আগ', 'aug'], ['সেপ', 'sep'], ['অক্ট', 'oct'], ['নভ', 'nov'], ['ডিস', 'dec']].map(m => m.map(clean))
const TYPES: [NonNullable<Order['type']>, string][] = [
  ['reception', 'বৌ\\s*ভাত[^\\s,]*|বউভাত[^\\s,]*|bou\\s*bhat|reception'],
  ['wedding', 'বিয়ে(?:র)?\\s*(?:বাড়ি(?:র)?)?|biye(?:r)?\\s*(?:bari(?:r)?)?|wedding'],
  ['annaprashan', 'অন্নপ্রাশন[^\\s,]*|annaprashan|onnoprashon'], ['birthday', 'জন্মদিন[^\\s,]*|jonmodin(?:er)?|birthday'],
  ['shraddha', 'শ্রাদ্ধ[^\\s,]*|shraddha|sraddho'], ['corporate', 'অফিস[^\\s,]*|corporate|office'],
]
const SLOT_WORDS: [NonNullable<Order['slot']>, string][] = [
  ['morning', 'সকাল[^\\s,]*|sokal(?:e)?|morning'], ['noon', 'দুপুর[^\\s,]*|dupur(?:e)?|lunch'],
  ['night', 'রাতে|রাতের|সন্ধ্যা[^\\s,]*|rate(?=\\s|,|$)|sondhya|dinner|evening'],
]
const FILLER = re('(^|\\s)(?:টাকা|taka|আর|ar|and|এবং|ও|o|সাথে|সঙ্গে|তারিখ|tarikh|জন্য|for|er|এর|on|at|লাগবে|lagbe|হবে|hobe|প্রতি|per|মোট|total|the|of)(?=\\s|$)', 'gi')
const tidy = (s: string) => s.replace(FILLER, ' ').replace(/[-:.()"'₹=]+/g, ' ').replace(/\s+/g, ' ').trim()
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const scaled = (n: string, unit?: string) => Number(n) * (!unit ? 1 : /^(লা|ল|la)/.test(unit) ? 100_000 : 1000)

export function parseOrder(input: string, menu: MenuEntry[], words: { plate: string; other: string }): Order {
  let s = clean(toAsciiDigits(input))
  for (let i = 0; i < 3; i++) s = s.replace(/(\d),(?=\d{2,3}(?!\d))/g, '$1')
  const order: Order = { items: [] }
  const take = (pattern: RegExp) => { const m = s.match(pattern); if (m) s = s.replace(m[0], ' | '); return m }

  const date = take(re(`(\\d{1,2})\\s*(?:ই|শে|লা|রা|th|st|nd|rd)?\\s*(${MONTHS.flat().join('|')})[^\\s,।|\\d]*(?:\\s*(20\\d\\d))?`))
  if (date) {
    const day = (year: number) => `${year}-${String(MONTHS.findIndex(m => m.includes(date[2])) + 1).padStart(2, '0')}-${date[1].padStart(2, '0')}`
    const now = today(), year = Number(now.slice(0, 4))
    const found = date[3] ? day(Number(date[3])) : day(year) < now ? day(year + 1) : day(year)
    if (!Number.isNaN(Date.parse(found)) && new Date(found).toISOString().startsWith(found)) order.date = found
  }
  const guests = take(re('(\\d+)\\s*(?:জন|লোক|গেস্ট|অতিথি|loker|lok|jon|guest|people|pax)[^\\s,।|]*'))
  if (guests) order.guests = Number(guests[1])
  order.type = TYPES.find(([, words]) => take(re(words)))?.[0]
  order.slot = SLOT_WORDS.find(([, words]) => take(re(words)))?.[0]

  const named = (words: string) => {
    const number = '(\\d+(?:\\.\\d+)?)\\s*(%|শতাংশ|percent)?' + UNIT + RUPEES
    const m = take(re(`(?:${words})\\s*${number}`)) ?? take(re(`${number}\\s*(?:${words})`))
    return m && { value: scaled(m[1], m[3]), percent: !!m[2] }
  }
  const discount = named('ছাড়|discount|chhar')
  if (discount) { order.discount = discount.value; order.discountIsPercent = discount.percent }
  order.advance = named('অগ্রিম|অ্যাডভান্স|advance|agrim')?.value

  s = s.replace(re('(\\d+)\\s*(?:টাকা|taka|rs)\\s*(?:প্রতি|per|করে|kore)?\\s*(প্লেট|plate)(?!\\s*\\d)', 'gi'), '$2 $1')
  const add = (name: string, quantity: number, rate: number, per_plate = false) => order.items.push({ name, quantity, rate, per_plate })
  const guestCount = order.guests ?? 1

  for (const part of s.split(/[|,।;\n]+/)) {
    const pattern = re(`(?:([^\\d]*?)(\\d+)\\s*(${PIECE})\\s*([^\\d]*?)|([^\\d]*?))(\\d+(?:\\.\\d+)?)${UNIT}${RUPEES}\\s*(করে|kore|each)?`, 'gi')
    let end = 0, unnamed = false
    for (const m of part.matchAll(pattern)) {
      end = m.index + m[0].length
      const quantity = Number(m[2] ?? 0), rate = scaled(m[6], m[7]), each = !!m[8], pieceIsPlate = !!m[3] && PLATE.test(m[3])
      let name = tidy(`${m[1] ?? ''} ${m[4] ?? m[5] ?? ''}`) || (pieceIsPlate ? m[3] : '')
      const plate = pieceIsPlate || PLATE.test(name)
      unnamed = !name
      name = !name ? words.other : name.replace(PLATE, '') === '' ? words.plate : capital(name)
      if (plate) add(name, quantity || guestCount, rate, !quantity)
      else if (quantity) each || rate < 1000 ? add(name, quantity, rate) : add(`${name} (${quantity})`, 1, rate)
      else if (each) add(name, guestCount, rate, true)
      else add(name, 1, rate)
    }
    const rest = tidy(part.slice(end))
    if (unnamed && rest.length > 1) order.items.at(-1)!.name = capital(rest)
    else if (rest.length > 2) {
      const known = menu.find(m => clean(m.name).includes(rest) || rest.includes(clean(m.name)))
      if (known) add(known.name, known.per_plate ? guestCount : 1, known.rate, known.per_plate)
    }
  }
  return order
}
