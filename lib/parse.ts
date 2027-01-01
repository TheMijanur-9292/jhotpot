// Turns a spoken or typed order into a quotation, in English, Bengali, Hindi or a mix:
// "Wedding for 200 guests, plate 450, decoration 30000, advance 20000"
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
const END = '(?![a-z])' // the end of a Latin word, so "k" is not read in "kg"

const UNIT = `\\s*(হাজার|हज़ार|हजार|hajar|hazar|hazaar|thousand${END}|k${END}|লাখ|লক্ষ|लाख|lakhs?${END}|lac${END})?`
const MONEY = `টাকা|रुपये|रुपए|रुपया|रूपये|रु\\.?|taka${END}|rs\\.?${END}|₹|rupees${END}|rupaye${END}`
const RUPEES = `\\s*(?:${MONEY})?`
const PLATE_WORDS = `প্লেট|থালা|प्लेट|थाली|plates?${END}|thalas?${END}|thalis?${END}`
const PLATE = re(PLATE_WORDS)
const PIECE = `টা(?!কা)|টি|খানা|नग|पीस|ta${END}|ti${END}|pcs${END}|pieces?${END}|nos${END}|x${END}|×|${PLATE_WORDS}`
const EACH = `করে|প্রতিটি|प्रत्येक|प्रति नग|की दर से|के हिसाब से|kore${END}|each${END}`
const MONTHS = [
  'জানু|जनव|jan(?:uary)?', 'ফেব|फ़रव|फरव|feb(?:ruary)?', 'মার্চ|मार्च|mar(?:ch)?', 'এপ্রি|अप्रै|apr(?:il)?', 'মে|मई|may', 'জুন|जून|june?', 'জুল|जुल|july?',
  'আগ|अगस्त|aug(?:ust)?', 'সেপ|सितं|सितम|sep(?:t|tember)?', 'অক্ট|अक्टू|अक्तू|oct(?:ober)?', 'নভ|नवं|नवम|nov(?:ember)?', 'ডিস|दिसं|दिसम|dec(?:ember)?',
].map(words => `(?:${words})${END}`)
const MONTH = `(${MONTHS.join('|')})[^\\s,।|\\da-z]*`
const TYPES: [NonNullable<Order['type']>, string][] = [
  ['reception', 'বৌ\\s*ভাত[^\\s,]*|বউভাত[^\\s,]*|रिसेप्शन[^\\s,]*|bou\\s*bhat|reception'],
  ['wedding', `বিয়ে(?:র)?\\s*(?:বাড়ি(?:র)?)?|शादी|विवाह|biye(?:r)?\\s*(?:bari(?:r)?)?|wedding|marriage|sha+di${END}`],
  ['annaprashan', 'অন্নপ্রাশন[^\\s,]*|अन्नप्राशन[^\\s,]*|annaprashan|onnoprashon'], ['birthday', 'জন্মদিন[^\\s,]*|जन्मदिन[^\\s,]*|बर्थडे|jonmodin(?:er)?|janamdin|birthday(?:\\s+party)?'],
  ['shraddha', 'শ্রাদ্ধ[^\\s,]*|श्राद्ध[^\\s,]*|shraddha|sraddho'], ['corporate', `অফিস[^\\s,]*|ऑफ़िस[^\\s,]*|ऑफिस[^\\s,]*|corporate|office${END}`],
]
const SLOT_WORDS: [NonNullable<Order['slot']>, string][] = [
  ['morning', 'সকাল[^\\s,]*|सुबह|sokal(?:e)?|morning|breakfast'], ['noon', 'দুপুর[^\\s,]*|दोपहर|लंच|dupur(?:e)?|afternoon|lunch'],
  // "rate" is Bengali for "at night" in Latin letters, but "rate 450" is a price.
  ['night', `রাতে|রাতের|সন্ধ্যা[^\\s,]*|रात|शाम|डिनर|(?<![a-z])rate${END}(?!\\s*[\\d₹])|sondhya|dinner|evening|night`],
]
const FILLER = `(?:${MONEY}|আর|এবং|ও|সাথে|সঙ্গে|তারিখ|জন্য|এর|লাগবে|হবে|প্রতি|মোট|और|की|के|का|को|में|पर|से|लिए|तारीख़|तारीख|चाहिए|प्रति|कुल|ar|o|tarikh|er|lagbe|hobe|and|with|for|on|at|a|an|is|per|total|the|of|rate|party)`
const EDGES = re(`^(?:${FILLER}(?:\\s+|$))+|(?:\\s+${FILLER})+$`, 'gi')
/** Drops small words around a name, not inside it: "and rice and beans at" becomes "rice and beans". */
const tidy = (s: string) => s.replace(/[-:.()"'₹=@]+/g, ' ').replace(/\s+/g, ' ').trim().replace(EDGES, '').trim()
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const scaled = (n: string, unit?: string) => Number(n) * (!unit ? 1 : /^(লা|ল|ला|la)/.test(unit) ? 100_000 : 1000)

function toDay(number: string, month: string, givenYear?: string): string | undefined {
  const index = MONTHS.findIndex(m => re(`^${m}`).test(month)), now = today(), year = Number(now.slice(0, 4))
  const day = (y: number) => `${y}-${String(index + 1).padStart(2, '0')}-${number.padStart(2, '0')}`
  const found = givenYear ? day(Number(givenYear)) : day(year) < now ? day(year + 1) : day(year)
  return !Number.isNaN(Date.parse(found)) && new Date(found).toISOString().startsWith(found) ? found : undefined
}

export function parseOrder(input: string, menu: MenuEntry[], words: { plate: string; other: string }): Order {
  let s = clean(toAsciiDigits(input))
  for (let i = 0; i < 3; i++) s = s.replace(/(\d),(?=\d{2,3}(?!\d))/g, '$1')
  const order: Order = { items: [] }
  const take = (pattern: RegExp) => { const m = s.match(pattern); if (m) s = s.replace(m[0], ' | '); return m }

  const dayFirst = take(re(`(?<!\\d)(\\d{1,2})\\s*(?:ই|শে|লা|রা|th|st|nd|rd)?\\s*(?:of\\s+)?${MONTH}(?:\\s*(20\\d\\d)(?!\\d))?`))
  const monthFirst = dayFirst ? null : take(re(`(?<![a-z])${MONTH}\\s*(\\d{1,2})(?:th|st|nd|rd)?(?!\\d)(?:\\s*(20\\d\\d)(?!\\d))?`))
  if (dayFirst) order.date = toDay(dayFirst[1], dayFirst[2], dayFirst[3])
  else if (monthFirst) order.date = toDay(monthFirst[2], monthFirst[1], monthFirst[3])

  const guests = take(re(`(\\d+)\\s*(?:জন|লোক|গেস্ট|অতিথি|लोग|मेहमान|व्यक्ति|आदमी|loker|lok${END}|jon(?:er)?${END}|log(?:on)?${END}|guests?|people|persons?|pax|mehmaan)[^\\s,।|]*`)) ?? take(re(`guests?\\s*:?\\s*(\\d+)`))
  if (guests) order.guests = Number(guests[1])
  order.type = TYPES.find(([, words]) => take(re(words)))?.[0]
  order.slot = SLOT_WORDS.find(([, words]) => take(re(words)))?.[0]

  const named = (words: string) => {
    const number = `(?:₹|rs\\.?)?\\s*(\\d+(?:\\.\\d+)?)\\s*(%|শতাংশ|प्रतिशत|percent)?${UNIT}${RUPEES}`
    const m = take(re(`(?:${words})\\s*(?:of\\s+|:\\s*)?${number}`)) ?? take(re(`${number}\\s*(?:${words})`))
    return m && { value: scaled(m[1], m[3]), percent: !!m[2] }
  }
  const discount = named(`ছাড়|छूट|डिस्काउंट|discount|chhar|chhoot|off${END}`)
  if (discount) { order.discount = discount.value; order.discountIsPercent = discount.percent }
  order.advance = named('অগ্রিম|অ্যাডভান্স|एडवांस|अग्रिम|पेशगी|advance|agrim')?.value

  // "450 per plate" becomes "plate 450", and "60 chairs at 10 each" becomes "60x chairs 10 each".
  s = s.replace(re(`(\\d+)\\s*(?:(?:${MONEY})\\s*(?:প্রতি|प्रति|per|a|করে|kore)?|প্রতি|प्रति|per|a)\\s*(${PLATE_WORDS})(?!\\s*[\\d₹])`, 'gi'), '$2 $1')
  s = s.replace(re(`(^|[|,।;\\n]\\s*)(\\d+)\\s+([^\\d|,।;\\n]+?)\\s+(\\d+(?:\\.\\d+)?${RUPEES}\\s*(?:${EACH}))`, 'gi'), '$1$2x $3 $4')
  const add = (name: string, quantity: number, rate: number, per_plate = false) => order.items.push({ name, quantity, rate, per_plate })
  const guestCount = order.guests ?? 1

  for (const part of s.split(/[|,।;\n]+/)) {
    const pattern = re(`(?:([^\\d]*?)(\\d+)\\s*(${PIECE})\\s*([^\\d]*?)|([^\\d]*?))(\\d+(?:\\.\\d+)?)${UNIT}${RUPEES}\\s*(${EACH})?`, 'gi')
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
