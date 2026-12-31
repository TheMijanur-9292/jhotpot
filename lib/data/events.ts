import { isUuid, rows } from '../db.ts'

export type StaffOption = { id: string; name: string; job: string; assigned: boolean; busy: string | null }
export type Entry = { id: string; day: string; amount: number }

const both = (a: string, b: string) => isUuid(a) && isUuid(b)

/** Active employees, plus anyone already on this event. busy names the event that clashes. */
export const eventStaff = (businessId: string, quotationId: string) =>
  rows<StaffOption>(`select e.id, e.name, e.job, s.employee_id is not null as assigned,
      (select c.name from event_staff s2 join quotations q2 on q2.id = s2.quotation_id join customers c on c.id = q2.customer_id
       where s2.employee_id = e.id and q2.id <> q.id and q2.status = 'confirmed' and q2.event_date = q.event_date and q2.slot = q.slot limit 1) as busy
    from quotations q join employees e on e.business_id = q.business_id
    left join event_staff s on s.quotation_id = q.id and s.employee_id = e.id
    where q.business_id = $1 and q.id = $2 and (e.active or s.employee_id is not null) order by e.name`, [businessId, quotationId])

export const assign = async (businessId: string, quotationId: string, employeeId: string, on: boolean) => {
  if (!both(quotationId, employeeId)) return
  if (on) await rows(`insert into event_staff (business_id, quotation_id, employee_id, day_rate)
    select q.business_id, q.id, e.id, case e.pay_type when 'day' then e.wage else round(e.wage / 30, 2) end
    from quotations q join employees e on e.business_id = q.business_id
    where q.business_id = $1 and q.id = $2 and e.id = $3 and q.status = 'confirmed' and e.active on conflict do nothing`, [businessId, quotationId, employeeId])
  else await rows('delete from event_staff where business_id = $1 and quotation_id = $2 and employee_id = $3', [businessId, quotationId, employeeId])
}

export const setStaffNeeded = async (businessId: string, id: string, n: number) =>
  isUuid(id) ? rows('update quotations set staff_needed = $3 where business_id = $1 and id = $2', [businessId, id, n]) : []

export const listReceipts = (businessId: string, quotationId: string) =>
  rows<Entry>('select id, paid_on as day, amount from customer_payments where business_id = $1 and quotation_id = $2 order by paid_on, created_at', [businessId, quotationId])
export const addReceipt = async (businessId: string, quotationId: string, day: string, amount: number) =>
  isUuid(quotationId) ? rows(`insert into customer_payments (business_id, quotation_id, paid_on, amount)
    select business_id, id, $3, $4 from quotations where business_id = $1 and id = $2 and status = 'confirmed'`, [businessId, quotationId, day, amount]) : []
export const deleteReceipt = async (businessId: string, id: string) =>
  isUuid(id) ? rows('delete from customer_payments where business_id = $1 and id = $2', [businessId, id]) : []

export const listExpenses = (businessId: string, quotationId: string) =>
  rows<{ id: string; description: string; amount: number }>('select id, description, amount from event_expenses where business_id = $1 and quotation_id = $2 order by created_at', [businessId, quotationId])
export const addExpense = async (businessId: string, quotationId: string, description: string, amount: number) =>
  isUuid(quotationId) ? rows(`insert into event_expenses (business_id, quotation_id, description, amount)
    select business_id, id, $3, $4 from quotations where business_id = $1 and id = $2 and status = 'confirmed'`, [businessId, quotationId, description, amount]) : []
export const deleteExpense = async (businessId: string, id: string) =>
  isUuid(id) ? rows('delete from event_expenses where business_id = $1 and id = $2', [businessId, id]) : []

export type EventMoney = { id: string; customer: string; event_type: string; event_date: string; total: number; wages: number; expenses: number; profit: number; due: number }
export const eventMoney = (businessId: string) =>
  rows<EventMoney>(`select q.id, c.name as customer, q.event_type, q.event_date, m.total, m.wages, m.expenses, m.profit, m.due
    from quotations q join customers c on c.id = q.customer_id join quotation_money m on m.quotation_id = q.id
    where q.business_id = $1 and q.status = 'confirmed' order by q.event_date desc, q.number desc limit 100`, [businessId])

export const customersWhoOwe = (businessId: string) =>
  rows<{ id: string; name: string; phone: string; due: number }>(`select c.id, c.name, c.phone, sum(m.due) as due
    from quotations q join customers c on c.id = q.customer_id join quotation_money m on m.quotation_id = q.id
    where q.business_id = $1 and q.status = 'confirmed' group by c.id having sum(m.due) > 0 order by due desc`, [businessId])
