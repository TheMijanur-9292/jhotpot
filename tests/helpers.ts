import { randomUUID } from 'node:crypto'
import { signUp } from '../lib/accounts.ts'
import { saveCustomer } from '../lib/data/customers.ts'
import { saveEmployee } from '../lib/data/employees.ts'
import { saveQuotation, setStatus, type QuotationInput } from '../lib/data/quotations.ts'
import { today } from '../lib/i18n.ts'

export const password = 'a long password'
export const email = () => `${randomUUID()}@example.com`
export const person = () => ({ name: 'Owner', business: 'Caterer', email: email(), password })
export const newBusiness = async () => (await signUp(person()))!
export const later = (days: number) => new Date(Date.parse(today()) + days * 86_400_000).toISOString().slice(0, 10)
export const newCustomer = async (businessId: string) => (await saveCustomer(businessId, null, { name: 'রায় পরিবার', phone: '5550010011', address: 'বালিগঞ্জ', note: '' }))!
export const newEmployee = async (businessId: string, wage = 800, pay_type: 'day' | 'month' = 'day') => (await saveEmployee(businessId, null, { name: 'বাপি', phone: '', job: 'cook', pay_type, wage }))!
export const order = (customerId: string, change: Partial<QuotationInput> = {}): QuotationInput => ({
  customer: { id: customerId }, event_type: 'wedding', event_date: later(5), slot: 'night', guests: 200, venue: '', discount: 5, discount_is_percent: true, advance: 20000, terms: '',
  items: [{ name: 'প্লেট', quantity: 200, rate: 450, per_plate: true }, { name: 'ডেকোরেশন', quantity: 1, rate: 30000, per_plate: false }], ...change,
})
export async function newEvent(businessId: string, change: Partial<QuotationInput> = {}) {
  const saved = await saveQuotation(businessId, 'business', null, order(await newCustomer(businessId), change))
  if (typeof saved === 'string') throw new Error(saved)
  await setStatus(businessId, saved.id, 'confirmed')
  return saved.id
}
