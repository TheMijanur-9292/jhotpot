import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import * as b from '../lib/data/business.ts'
import * as c from '../lib/data/customers.ts'
import * as e from '../lib/data/employees.ts'
import * as ev from '../lib/data/events.ts'
import { homeFigures } from '../lib/data/home.ts'
import * as q from '../lib/data/quotations.ts'
import { pool, rows } from '../lib/db.ts'
import { totals } from '../lib/money.ts'
import { later, newBusiness, newCustomer, newEmployee, newEvent, order } from './helpers.ts'

after(() => pool().end())
const two = async () => [(await newBusiness()).businessId, (await newBusiness()).businessId]

test('nothing of one business can be read, changed or deleted from another', async () => {
  const [mine, theirs] = await two(), customer = await newCustomer(mine), employee = await newEmployee(mine), event = await newEvent(mine)
  await b.saveMenuItem(mine, 'প্লেট', 450, true)
  await ev.addReceipt(mine, event, later(0), 1000)
  await ev.addExpense(mine, event, 'বাজার', 500)
  await ev.assign(mine, event, employee, true)
  await e.markAttendance(mine, later(0), [{ id: employee, status: 'present', overtime: 0 }])
  await e.payEmployee(mine, employee, later(0), 100)
  const [receipt] = await ev.listReceipts(mine, event), [expense] = await ev.listExpenses(mine, event), [payment] = await e.employeePayments(mine, employee), [item] = await b.listMenu(mine)
  const everything = async () => JSON.stringify([await c.listCustomers(mine), await q.getQuotation(mine, event), await ev.eventStaff(mine, event), await ev.listReceipts(mine, event), await ev.listExpenses(mine, event), await e.listEmployees(mine), await e.employeeAttendance(mine, employee), await b.listMenu(mine)])
  const before = await everything()

  assert.deepEqual([await c.getCustomer(theirs, customer), await q.getQuotation(theirs, event), await e.getEmployee(theirs, employee)], [null, null, null])
  for (const list of [c.listCustomers(theirs), c.customerNames(theirs), q.listQuotations(theirs), q.listEvents(theirs, 'upcoming'), q.openQuotations(theirs), q.customerQuotations(theirs, customer), ev.eventStaff(theirs, event), ev.listReceipts(theirs, event), ev.listExpenses(theirs, event),
    ev.eventMoney(theirs), ev.customersWhoOwe(theirs), e.listEmployees(theirs), e.employeeDuties(theirs, employee), e.employeeAttendance(theirs, employee), e.employeePayments(theirs, employee), e.attendanceOn(theirs, later(0)), b.listMenu(theirs)]) assert.deepEqual(await list, [])
  assert.deepEqual(Object.values(await homeFigures(theirs)), [0, 0, 0, 0, 0, 0, 0])

  assert.equal(await c.saveCustomer(theirs, customer, { name: 'x', phone: '', address: '', note: '' }), null)
  assert.equal(await e.saveEmployee(theirs, employee, { name: 'x', phone: '', job: 'cook', pay_type: 'day', wage: 1 }), null)
  assert.equal(await q.saveQuotation(theirs, 'business', event, order(customer)), 'missing')
  assert.equal(await q.saveQuotation(theirs, 'business', null, order(customer)), 'missing')
  await c.deleteCustomer(theirs, customer); await q.deleteQuotation(theirs, event); await q.setStatus(theirs, event, 'cancelled'); await e.deleteEmployee(theirs, employee); await e.setActive(theirs, employee, false)
  await ev.assign(theirs, event, employee, false); await ev.setStaffNeeded(theirs, event, 99); await ev.addReceipt(theirs, event, later(0), 5); await ev.addExpense(theirs, event, 'x', 5); await ev.deleteReceipt(theirs, receipt.id); await ev.deleteExpense(theirs, expense.id)
  await e.markAttendance(theirs, later(0), [{ id: employee, status: 'absent', overtime: 0 }]); await e.markAttendance(theirs, later(0), [{ id: employee, status: null, overtime: 0 }]); await e.payEmployee(theirs, employee, later(0), 5); await e.deleteStaffPayment(theirs, payment.id); await b.deleteMenuItem(theirs, item.id)
  assert.equal(await everything(), before)
})

test('the database itself refuses links across businesses', async () => {
  const [mine, theirs] = await two(), employee = await newEmployee(theirs), event = await newEvent(mine)
  await assert.rejects(rows('insert into event_staff (business_id, quotation_id, employee_id, day_rate) values ($1, $2, $3, 1)', [mine, event, employee]), { code: '23503' })
})

test('quotation totals match between the screen and the database, and numbers count up', async () => {
  const [mine] = await two(), customer = await newCustomer(mine)
  for (const change of [{}, { discount: 5000, discount_is_percent: false }, { discount: 9_999_999, discount_is_percent: false }, { discount: 33, items: [{ name: 'x', quantity: 7, rate: 99.99, per_plate: false }] }]) {
    const input = order(customer, change), saved = await q.saveQuotation(mine, 'business', null, input)
    assert.ok(typeof saved === 'object')
    assert.equal((await q.getQuotation(mine, saved.id))!.total, totals(input.items, input.discount, input.discount_is_percent).total)
  }
  assert.deepEqual((await q.listQuotations(mine)).map(x => x.number), [104, 103, 102, 101])
  assert.equal((await q.listQuotations(mine, '102')).length, 1)
})

test('the free plan stops at five a month, even when saves arrive together', async () => {
  const [mine] = await two(), customer = await newCustomer(mine)
  const results = await Promise.all(Array.from({ length: 7 }, () => q.saveQuotation(mine, 'free', null, order(customer))))
  assert.equal(results.filter(r => r === 'limit').length, 2)
  const [first] = await q.listQuotations(mine)
  assert.ok(typeof await q.saveQuotation(mine, 'free', first.id, order(customer, { guests: 10 })) === 'object')
})

test('a new customer is created with the quotation', async () => {
  const [mine] = await two(), saved = await q.saveQuotation(mine, 'business', null, { ...order(''), customer: { name: 'তিথি পাল', phone: '5550010016' } })
  assert.ok(typeof saved === 'object')
  assert.equal((await q.getQuotation(mine, saved.id))?.customer, 'তিথি পাল')
})

test('event money: paid, due, wages, expenses and profit', async () => {
  const [mine] = await two(), event = await newEvent(mine), day = await newEmployee(mine, 800), month = await newEmployee(mine, 15000, 'month')
  await ev.addReceipt(mine, event, later(0), 20000); await ev.addExpense(mine, event, 'বাজার', 41000); await ev.assign(mine, event, day, true); await ev.assign(mine, event, month, true); await ev.assign(mine, event, month, true)
  const m = (await q.getQuotation(mine, event))!
  assert.deepEqual([m.total, m.paid, m.due, m.wages, m.expenses, m.profit], [114000, 20000, 94000, 1300, 41000, 71700])
  assert.equal(await q.deleteQuotation(mine, event), false)
  assert.equal((await ev.customersWhoOwe(mine))[0].due, 94000)
})

test('a clash is the same day and time on two confirmed events', async () => {
  const [mine] = await two(), employee = await newEmployee(mine), first = await newEvent(mine), second = await newEvent(mine), lunch = await newEvent(mine, { slot: 'noon' })
  for (const id of [first, second, lunch]) await ev.assign(mine, id, employee, true)
  const clashes = async (id: string) => (await q.getQuotation(mine, id))!.clashes
  assert.deepEqual([await clashes(first), await clashes(second), await clashes(lunch)], [1, 1, 0])
  await q.setStatus(mine, second, 'cancelled')
  assert.equal(await clashes(first), 0)
})

test('wages: half days, overtime, advances, and a raise that leaves the past alone', async () => {
  const [mine] = await two(), id = await newEmployee(mine, 800), mark = (n: number, status: e.AttendanceStatus, overtime = 0) => e.markAttendance(mine, later(-n), [{ id, status, overtime }])
  await mark(4, 'present', 2); await mark(3, 'half'); await mark(2, 'absent', 5)
  await e.saveEmployee(mine, id, { name: 'বাপি', phone: '', job: 'cook', pay_type: 'day', wage: 1000 })
  await mark(1, 'present'); await mark(4, 'present', 1)
  await e.payEmployee(mine, id, later(0), 3000)
  const m = (await e.getEmployee(mine, id))!
  assert.deepEqual([m.days, m.absent, m.earned, m.paid, m.due], [2.5, 1, 800 + 100 + 400 + 1000, 3000, -700])
  assert.equal(await e.deleteEmployee(mine, id), false)
})

test('leaving clears future duties and keeps past ones', async () => {
  const [mine] = await two(), id = await newEmployee(mine), past = await newEvent(mine, { event_date: later(-3) }), next = await newEvent(mine)
  await ev.assign(mine, past, id, true); await ev.assign(mine, next, id, true); await e.setActive(mine, id, false)
  assert.deepEqual([(await q.getQuotation(mine, past))!.staff, (await q.getQuotation(mine, next))!.staff], [1, 0])
})

test('saving a menu name again changes its rate, and search treats % as plain text', async () => {
  const [mine] = await two()
  await b.saveMenuItem(mine, 'প্লেট', 450, true); await b.saveMenuItem(mine, 'প্লেট', 480.5, true)
  assert.deepEqual((await b.listMenu(mine)).map(m => m.rate), [480.5])
  await newCustomer(mine); await c.saveCustomer(mine, null, { name: '100% Events', phone: '', address: '', note: '' })
  assert.deepEqual((await c.listCustomers(mine, '%')).map(x => x.name), ['100% Events'])
})
