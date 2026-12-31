import type { PoolClient } from 'pg'
import { inUse, isUuid, rows, transaction } from '../db.ts'
import { today, type EVENT_TYPES, type SLOTS, type STATUSES } from '../i18n.ts'
import type { Item } from '../money.ts'
import { FREE_QUOTATIONS, type Plan } from '../plans.ts'
import { like } from './customers.ts'

export type Status = keyof typeof STATUSES
export type QuotationInput = {
  customer: { id: string } | { name: string; phone: string }
  event_type: keyof typeof EVENT_TYPES; event_date: string; slot: keyof typeof SLOTS; guests: number; venue: string
  discount: number; discount_is_percent: boolean; advance: number; terms: string; items: Item[]
}
export type QuotationRow = {
  id: string; number: number; customer_id: string; customer: string; event_type: string; event_date: string; slot: string
  guests: number; venue: string; status: Status; staff_needed: number; total: number; due: number; staff: number; clashes: number
}
export type Quotation = QuotationRow & {
  customer_phone: string; discount: number; discount_is_percent: boolean; advance: number; terms: string
  subtotal: number; paid: number; wages: number; expenses: number; profit: number; items: Item[]
}

// Somebody assigned here who is also on another confirmed event that day and time.
const CLASHES = `(select count(*)::int from event_staff s where s.quotation_id = q.id and exists (
  select 1 from event_staff s2 join quotations q2 on q2.id = s2.quotation_id where s2.employee_id = s.employee_id and q2.id <> q.id
  and q2.status = 'confirmed' and q2.event_date = q.event_date and q2.slot = q.slot))`
const ROW = `q.id, q.number, q.customer_id, c.name as customer, q.event_type, q.event_date, q.slot, q.guests, q.venue, q.status, q.staff_needed,
  m.total, m.due, (select count(*)::int from event_staff s where s.quotation_id = q.id) as staff, ${CLASHES} as clashes`
const FROM = 'from quotations q join customers c on c.id = q.customer_id join quotation_money m on m.quotation_id = q.id where q.business_id = $1'

export const listQuotations = (businessId: string, search = '', status: Status | null = null) =>
  rows<QuotationRow>(`select ${ROW} ${FROM} and ($3::text is null or q.status = $3)
    and (c.name ilike $2 or q.venue ilike $2 or q.number::text ilike $2) order by q.number desc limit 200`, [businessId, like(search), status])

export const customerQuotations = (businessId: string, customerId: string) =>
  rows<QuotationRow>(`select ${ROW} ${FROM} and q.customer_id = $2 order by q.number desc`, [businessId, customerId])

export const openQuotations = (businessId: string) =>
  rows<QuotationRow>(`select ${ROW} ${FROM} and q.status in ('draft', 'sent') order by q.event_date limit 50`, [businessId])

export const listEvents = (businessId: string, when: 'upcoming' | 'past') =>
  rows<QuotationRow>(`select ${ROW} ${FROM} and q.status = 'confirmed' and q.event_date ${when === 'past' ? '<' : '>='} $2
    order by q.event_date ${when === 'past' ? 'desc' : 'asc'}, q.number limit 200`, [businessId, today()])

export async function getQuotation(businessId: string, id: string): Promise<Quotation | null> {
  if (!isUuid(id)) return null
  const [quotation] = await rows<Quotation>(`select ${ROW}, c.phone as customer_phone, q.discount, q.discount_is_percent, q.advance, q.terms,
    m.subtotal, m.paid, m.wages, m.expenses, m.profit ${FROM} and q.id = $2`, [businessId, id])
  if (!quotation) return null
  quotation.items = await rows<Item>('select name, quantity, rate, per_plate from quotation_items where business_id = $1 and quotation_id = $2 order by position', [businessId, id])
  return quotation
}

export const quotationsThisMonth = async (businessId: string) =>
  (await rows<{ n: number }>(COUNT_MONTH, [businessId, today()]))[0].n
const COUNT_MONTH = `select count(*)::int as n from quotations where business_id = $1
  and date_trunc('month', created_at at time zone 'Asia/Kolkata') = date_trunc('month', $2::date::timestamp)`

async function writeItems(db: PoolClient, businessId: string, id: string, items: Item[]) {
  await db.query('delete from quotation_items where business_id = $1 and quotation_id = $2', [businessId, id])
  for (const [position, i] of items.entries())
    await db.query('insert into quotation_items (business_id, quotation_id, position, name, quantity, rate, per_plate) values ($1, $2, $3, $4, $5, $6, $7)',
      [businessId, id, position, i.name, i.quantity, i.rate, i.per_plate])
}

/** Creates (id null) or updates. 'limit': the free plan's month is used up. 'missing': no such quotation or customer here. */
export async function saveQuotation(businessId: string, plan: Plan, id: string | null, q: QuotationInput): Promise<{ id: string } | 'limit' | 'missing'> {
  if (id !== null && !isUuid(id)) return 'missing'
  return transaction(async db => {
    if (id === null) {
      // The lock makes two saves at once wait for each other, so neither the limit nor the number can be passed twice.
      await db.query('select 1 from businesses where id = $1 for update', [businessId])
      if (plan === 'free' && (await db.query(COUNT_MONTH, [businessId, today()])).rows[0].n >= FREE_QUOTATIONS) return 'limit'
    } else if (!(await db.query('select 1 from quotations where business_id = $1 and id = $2 for update', [businessId, id])).rowCount) return 'missing'

    let customerId: string
    if ('id' in q.customer) {
      if (!isUuid(q.customer.id) || !(await db.query('select 1 from customers where business_id = $1 and id = $2', [businessId, q.customer.id])).rowCount) return 'missing'
      customerId = q.customer.id
    } else customerId = (await db.query('insert into customers (business_id, name, phone) values ($1, $2, $3) returning id', [businessId, q.customer.name, q.customer.phone])).rows[0].id

    const values = [businessId, customerId, q.event_type, q.event_date, q.slot, q.guests, q.venue, q.discount, q.discount_is_percent, q.advance, q.terms]
    if (id === null) {
      const { last_quotation } = (await db.query('update businesses set last_quotation = last_quotation + 1 where id = $1 returning last_quotation', [businessId])).rows[0]
      id = (await db.query(`insert into quotations (business_id, customer_id, event_type, event_date, slot, guests, venue, discount, discount_is_percent, advance, terms, number, staff_needed)
        values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) returning id`, [...values, last_quotation, Math.ceil(q.guests / 45)])).rows[0].id as string
    } else await db.query(`update quotations set customer_id = $2, event_type = $3, event_date = $4, slot = $5, guests = $6, venue = $7,
        discount = $8, discount_is_percent = $9, advance = $10, terms = $11 where business_id = $1 and id = $12`, [...values, id])
    await writeItems(db, businessId, id, q.items)
    return { id }
  })
}

export const setStatus = async (businessId: string, id: string, status: Status) =>
  isUuid(id) ? rows('update quotations set status = $3 where business_id = $1 and id = $2', [businessId, id, status]) : []

/** False when money is recorded on it. Cancelling keeps that record. */
export const deleteQuotation = async (businessId: string, id: string) =>
  isUuid(id) && !await inUse(rows('delete from quotations where business_id = $1 and id = $2', [businessId, id]))
