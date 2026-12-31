import { inUse, isUuid, rows } from '../db.ts'

export type Customer = { id: string; name: string; phone: string; address: string; note: string }
const FIELDS = 'c.id, c.name, c.phone, c.address, c.note'

export const like = (search: string) => `%${search.normalize('NFC').replace(/[\\%_]/g, '\\$&')}%`

export const listCustomers = (businessId: string, search = '') =>
  rows<Customer & { due: number }>(`select ${FIELDS}, coalesce((select sum(m.due) from quotations q join quotation_money m on m.quotation_id = q.id
      where q.business_id = c.business_id and q.customer_id = c.id and q.status = 'confirmed'), 0) as due
    from customers c where c.business_id = $1 and (c.name ilike $2 or c.phone ilike $2 or c.address ilike $2) order by c.name limit 200`, [businessId, like(search)])

export const customerNames = (businessId: string) =>
  rows<{ id: string; name: string }>('select id, name from customers where business_id = $1 order by name', [businessId])

export async function getCustomer(businessId: string, id: string): Promise<Customer | null> {
  if (!isUuid(id)) return null
  return (await rows<Customer>(`select ${FIELDS} from customers c where c.business_id = $1 and c.id = $2`, [businessId, id]))[0] ?? null
}

export async function saveCustomer(businessId: string, id: string | null, c: Omit<Customer, 'id'>): Promise<string | null> {
  if (id !== null && !isUuid(id)) return null
  const values = [businessId, c.name, c.phone, c.address, c.note]
  const saved = id === null
    ? await rows<{ id: string }>('insert into customers (business_id, name, phone, address, note) values ($1, $2, $3, $4, $5) returning id', values)
    : await rows<{ id: string }>('update customers set name = $2, phone = $3, address = $4, note = $5 where business_id = $1 and id = $6 returning id', [...values, id])
  return saved[0]?.id ?? null
}

/** False when the customer has quotations, which must go first. */
export const deleteCustomer = async (businessId: string, id: string) =>
  isUuid(id) && !await inUse(rows('delete from customers where business_id = $1 and id = $2', [businessId, id]))
