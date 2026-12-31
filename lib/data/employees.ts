import { inUse, isUuid, rows, transaction } from '../db.ts'
import { today, type ATTENDANCE, type JOBS, type PAY_TYPES } from '../i18n.ts'
import type { Entry } from './events.ts'

export type Employee = { id: string; name: string; phone: string; job: keyof typeof JOBS; pay_type: keyof typeof PAY_TYPES; wage: number; active: boolean }
export type EmployeeMoney = { days: number; absent: number; overtime: number; earned: number; paid: number; due: number }
export type AttendanceStatus = keyof typeof ATTENDANCE
const FIELDS = 'e.id, e.name, e.phone, e.job, e.pay_type, e.wage, e.active'

export const listEmployees = (businessId: string) =>
  rows<Employee & EmployeeMoney & { next_day: string | null }>(`select ${FIELDS}, m.days, m.absent, m.overtime, m.earned, m.paid, m.due,
      (select min(q.event_date) from event_staff s join quotations q on q.id = s.quotation_id where s.employee_id = e.id and q.status = 'confirmed' and q.event_date >= $2) as next_day
    from employees e join employee_money m on m.employee_id = e.id where e.business_id = $1 order by e.active desc, e.name`, [businessId, today()])

export async function getEmployee(businessId: string, id: string) {
  if (!isUuid(id)) return null
  return (await rows<Employee & EmployeeMoney>(`select ${FIELDS}, m.days, m.absent, m.overtime, m.earned, m.paid, m.due
    from employees e join employee_money m on m.employee_id = e.id where e.business_id = $1 and e.id = $2`, [businessId, id]))[0] ?? null
}

export async function saveEmployee(businessId: string, id: string | null, e: Omit<Employee, 'id' | 'active'>): Promise<string | null> {
  if (id !== null && !isUuid(id)) return null
  const values = [businessId, e.name, e.phone, e.job, e.pay_type, e.wage]
  const saved = id === null
    ? await rows<{ id: string }>('insert into employees (business_id, name, phone, job, pay_type, wage) values ($1, $2, $3, $4, $5, $6) returning id', values)
    : await rows<{ id: string }>('update employees set name = $2, phone = $3, job = $4, pay_type = $5, wage = $6 where business_id = $1 and id = $7 returning id', [...values, id])
  return saved[0]?.id ?? null
}

/** Leaving ends the login and future duties. Attendance, wages and past events stay. */
export const setActive = async (businessId: string, id: string, active: boolean) => {
  if (!isUuid(id)) return
  await transaction(async db => {
    await db.query('update employees set active = $3 where business_id = $1 and id = $2', [businessId, id, active])
    if (active) return
    await db.query('delete from users u using memberships m where m.user_id = u.id and m.business_id = $1 and m.employee_id = $2', [businessId, id])
    await db.query('delete from links where business_id = $1 and employee_id = $2', [businessId, id])
    await db.query(`delete from event_staff s using quotations q where q.id = s.quotation_id and s.business_id = $1 and s.employee_id = $2 and q.event_date >= $3`, [businessId, id, today()])
  })
}

/** False when there is attendance, pay, a duty or a login. Use setActive for those. */
export const deleteEmployee = async (businessId: string, id: string) =>
  isUuid(id) && !await inUse(rows('delete from employees where business_id = $1 and id = $2', [businessId, id]))

export const employeeDuties = (businessId: string, id: string) =>
  rows<{ id: string; event_type: string; event_date: string; slot: string; venue: string }>(`select q.id, q.event_type, q.event_date, q.slot, q.venue
    from event_staff s join quotations q on q.id = s.quotation_id where s.business_id = $1 and s.employee_id = $2 and q.status = 'confirmed' and q.event_date >= $3 order by q.event_date`, [businessId, id, today()])
export const employeeAttendance = (businessId: string, id: string) =>
  rows<{ day: string; status: AttendanceStatus; overtime_hours: number }>('select day, status, overtime_hours from attendance where business_id = $1 and employee_id = $2 order by day desc limit 31', [businessId, id])
export const employeePayments = (businessId: string, id: string) =>
  rows<Entry>('select id, paid_on as day, amount from staff_payments where business_id = $1 and employee_id = $2 order by paid_on desc, created_at desc', [businessId, id])

export const attendanceOn = (businessId: string, day: string) =>
  rows<{ id: string; name: string; job: string; status: AttendanceStatus | null; overtime_hours: number | null }>(`select e.id, e.name, e.job, a.status, a.overtime_hours
    from employees e left join attendance a on a.employee_id = e.id and a.day = $2 where e.business_id = $1 and (e.active or a.status is not null) order by e.name`, [businessId, day])

/** Status null clears the day. The day's rate is fixed the first time it is marked. */
export const markAttendance = async (businessId: string, day: string, marks: { id: string; status: AttendanceStatus | null; overtime: number }[]) =>
  transaction(async db => {
    for (const m of marks) {
      if (!isUuid(m.id)) continue
      if (!m.status) await db.query('delete from attendance where business_id = $1 and employee_id = $2 and day = $3', [businessId, m.id, day])
      else await db.query(`insert into attendance (business_id, employee_id, day, status, overtime_hours, day_rate)
        select business_id, id, $3, $4, $5, case pay_type when 'day' then wage else round(wage / 30, 2) end from employees where business_id = $1 and id = $2
        on conflict (employee_id, day) do update set status = excluded.status, overtime_hours = excluded.overtime_hours`,
        [businessId, m.id, day, m.status, m.status === 'absent' ? 0 : m.overtime])
    }
  })

export const payEmployee = async (businessId: string, id: string, day: string, amount: number) =>
  isUuid(id) ? rows(`insert into staff_payments (business_id, employee_id, paid_on, amount) select business_id, id, $3, $4 from employees where business_id = $1 and id = $2`, [businessId, id, day, amount]) : []
export const deleteStaffPayment = async (businessId: string, id: string) =>
  isUuid(id) ? rows('delete from staff_payments where business_id = $1 and id = $2', [businessId, id]) : []
