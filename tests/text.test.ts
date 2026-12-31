import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isDay } from '../lib/i18n.ts'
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
test('WhatsApp opens a chat only for a real mobile number', () => {
  assert.match(whatsAppLink('9830012345', 'a b'), /^https:\/\/wa\.me\/919830012345\?text=a%20b$/)
  assert.match(whatsAppLink('5550010011', 'a'), /^https:\/\/wa\.me\/\?text=a$/)
})
