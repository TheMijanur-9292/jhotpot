import assert from 'node:assert/strict'
import { test } from 'node:test'
import { i18n, isDay, toLang } from '../lib/i18n.ts'
import { amount, phone, whole } from '../lib/input.ts'
import { parseOrder } from '../lib/parse.ts'
import { whatsAppLink } from '../lib/share.ts'

const menu = [{ name: 'জেনারেটর', rate: 6000, per_plate: false }, { name: 'স্টার্টার', rate: 90, per_plate: true }]
const read = (text: string) => { const o = parseOrder(text, menu, { plate: 'PLATE', other: 'OTHER' }); return { ...o, items: o.items.map(i => [i.name.normalize('NFC'), i.quantity, i.rate]) } }
const n = (s: string) => s.normalize('NFC')

test('reads a full Bengali order', () => {
  const o = read('২০০ লোকের বিয়েবাড়ি ২০ ফেব্রুয়ারি রাতে, প্লেট ৪৫০ টাকা, ডেকোরেশন ৩০ হাজার, ৫% ছাড়, অগ্রিম ২০ হাজার')
  assert.deepEqual(o.items, [['PLATE', 200, 450], ['ডেকোরেশন', 1, 30000]])
  assert.deepEqual([o.guests, o.type, o.slot, o.discount, o.discountIsPercent, o.advance, o.date?.slice(4)], [200, 'wedding', 'night', 5, true, 20000, '-02-20'])
})
test('reads speech without commas, in Latin letters', () => {
  const o = read('200 loker biye bari plate 450 taka decoration 30 hajar light 12000 taka advance 20 hajar')
  assert.deepEqual(o.items, [['PLATE', 200, 450], ['Decoration', 1, 30000], ['Light', 1, 12000]])
  assert.equal(o.advance, 20000)
})
test('reads English, piece counts, Indian commas and menu names', () => {
  assert.deepEqual(read('Wedding for 200 guests on 20 Feb dinner, plate 450, decoration 30000').items, [['PLATE', 200, 450], ['Decoration', 1, 30000]])
  assert.deepEqual(read('৮০ জনের জন্মদিন দুপুরে ভেজ প্লেট ৩২০ টাকা চেয়ার ৮০টা ১০ টাকা করে, জেনারেটর, স্টার্টার').items, [['ভেজ প্লেট', 80, 320], [n('চেয়ার'), 80, 10], ['জেনারেটর', 1, 6000], ['স্টার্টার', 80, 90]])
  assert.deepEqual(read('১৫০ লোক, ১,২০,০০০ টাকা প্যান্ডেল, ৪৫০ টাকা প্লেট').items, [[n('প্যান্ডেল'), 1, 120000], ['PLATE', 150, 450]])
})
test('reads a full Hindi order, with either kind of digits', () => {
  for (const text of ['200 लोगों की शादी, 20 फ़रवरी रात, प्लेट 450 रुपये, डेकोरेशन 30 हज़ार, 5% छूट, एडवांस 20 हज़ार', '२०० लोगों की शादी २० फ़रवरी रात प्लेट ४५० रुपये डेकोरेशन ३० हज़ार ५% छूट एडवांस २० हज़ार']) {
    const o = read(text)
    assert.deepEqual(o.items, [['PLATE', 200, 450], ['डेकोरेशन', 1, 30000]])
    assert.deepEqual([o.guests, o.type, o.slot, o.discount, o.discountIsPercent, o.advance, o.date?.slice(4)], [200, 'wedding', 'night', 5, true, 20000, '-02-20'])
  }
  assert.deepEqual(read('60 लोगों का जन्मदिन, नॉन-वेज प्लेट 450 रुपये, 60 कुर्सी 10 रुपये प्रत्येक, गुब्बारे की सजावट 5 हज़ार').items, [['नॉन वेज प्लेट', 60, 450], ['कुर्सी', 60, 10], ['गुब्बारे की सजावट', 1, 5000]])
})
test('reads everyday English phrasing', () => {
  assert.deepEqual(read('Birthday for 60 guests, non-veg plate 450, 60 chairs at 10 each, balloon decoration 5000').items, [['Non veg plate', 60, 450], ['Chairs', 60, 10], ['Balloon decoration', 1, 5000]])
  assert.deepEqual(read('wedding 200 guests plate 450 decoration 30000 light 12000, rice and beans at 300').items, [['PLATE', 200, 450], ['Decoration', 1, 30000], ['Light', 1, 12000], ['Rice and beans', 1, 300]])
  assert.deepEqual(read('120 people, ₹450 per plate, tent Rs 25,000').items, [['PLATE', 120, 450], ['Tent', 1, 25000]])
  const o = read('Reception on Feb 20 evening, 150 guests, plate rate 500, 10% off, advance of 15k')
  assert.deepEqual(o.items, [['PLATE', 150, 500]])
  assert.deepEqual([o.type, o.slot, o.discount, o.discountIsPercent, o.advance, o.date?.slice(4)], ['reception', 'night', 10, true, 15000, '-02-20'])
})
test('nonsense gives nothing instead of an error', () => {
  for (const text of ['', '   ', '|||', '((((', 'hello', '\\d+$', '৩২ ফেব্রুয়ারি']) assert.doesNotThrow(() => read(text))
  assert.deepEqual(read('hello').items, [])
  assert.equal(read('31 feb').date, undefined)
})
test('Bengali digits are read as numbers, and bad input is refused', () => {
  assert.deepEqual(['১,২০,০০০', '₹450.50', '-5', '1e9', '', '999999999'].map(amount), [120000, 450.5, null, null, null, null])
  assert.deepEqual(['৯৮৩০০ ০০০০০', 'abc', ''].map(phone), ['9830000000', null, ''])
  assert.deepEqual([whole('০'), whole('2.5'), whole('৪৫')], [null, null, 45])
  assert.deepEqual([isDay('2027-02-28'), isDay('2027-02-30'), isDay('x')], [true, false, false])
})
test('English is the default, and each language has its own numbers and dates', () => {
  assert.deepEqual([undefined, 'xx', 'toString', 'hi', 'bn'].map(toLang), ['en', 'en', 'en', 'hi', 'bn'])
  assert.deepEqual((['en', 'bn', 'hi'] as const).map(l => i18n(l).money(120000)), ['₹1,20,000', '₹১,২০,০০০', '₹1,20,000'])
  assert.match(i18n('hi').longDate('2027-02-20'), /^20 .+ 2027$/)
})
test('WhatsApp opens a chat only for a real mobile number', () => {
  assert.match(whatsAppLink('9830012345', 'a b'), /^https:\/\/wa\.me\/919830012345\?text=a%20b$/)
  assert.match(whatsAppLink('5550010011', 'a'), /^https:\/\/wa\.me\/\?text=a$/)
})
