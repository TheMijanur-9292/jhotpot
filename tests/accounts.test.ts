import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import * as a from '../lib/accounts.ts'
import { setActive } from '../lib/data/employees.ts'
import { activatePlan, endPlan } from '../lib/data/admin.ts'
import { pool, rows } from '../lib/db.ts'
import { email, newBusiness, newEmployee, password, person } from './helpers.ts'

after(() => pool().end())
const session = async (who: { userId: string; businessId: string }) => a.readSession(await a.createSession(who.userId, who.businessId))

test('an email signs up once, and a failed sign-up leaves no business behind', async () => {
  const p = person(), made = await a.signUp(p)
  assert.ok(made)
  assert.equal(await a.signUp({ ...p, business: 'left behind ' + p.email }), null)
  assert.equal((await rows('select 1 from businesses where name = $1', ['left behind ' + p.email])).length, 0)
})

test('login works, then locks after repeated failures', async () => {
  const p = person(), made = await a.signUp(p)
  assert.deepEqual(await a.logIn(p.email, password), made)
  for (let i = 0; i < 8; i++) assert.equal(await a.logIn(p.email, 'wrong'), 'wrong')
  assert.equal(await a.logIn(p.email, password), 'locked')
  assert.equal(await a.logIn(email(), password), 'wrong')
})

test('a session ends on logout and on expiry, and the raw token is not stored', async () => {
  const who = await newBusiness(), token = await a.createSession(who.userId, who.businessId)
  assert.equal((await a.readSession(token))?.role, 'owner')
  assert.equal((await rows('select 1 from sessions where token_hash = $1', [token])).length, 0)
  await a.endSession(token)
  assert.equal(await a.readSession(token), null)
  const old = await a.createSession(who.userId, who.businessId)
  await rows(`update sessions set expires_at = now() - interval '1 second' where user_id = $1`, [who.userId])
  assert.equal(await a.readSession(old), null)
})

test('a join link works once, gives the right role, and only for this business', async () => {
  const owner = await newBusiness(), other = await newBusiness(), employee = await newEmployee(owner.businessId)
  assert.equal(await a.createJoinLink(other.businessId, 'employee', employee), null)
  const token = (await a.createJoinLink(owner.businessId, 'employee', employee))!, input = { name: 'বাপি', email: email(), password }
  assert.equal(await a.joinBusiness(token, { ...input, email: (await rows<{ email: string }>('select email from users where id = $1', [owner.userId]))[0].email }), 'taken')
  const joined = await a.joinBusiness(token, input)
  assert.ok(typeof joined === 'object')
  assert.equal(await a.joinBusiness(token, { ...input, email: email() }), 'expired')
  const s = await session(joined)
  assert.deepEqual([s?.role, s?.employeeId, s?.businessId], ['employee', employee, owner.businessId])
  assert.equal(await a.createJoinLink(owner.businessId, 'employee', employee), null)
  await setActive(owner.businessId, employee, false)
  assert.equal(await a.logIn(input.email, password), 'wrong')
})

test('an owner can reset only their own team, never an owner or another business', async () => {
  const owner = await newBusiness(), other = await newBusiness()
  const manager = await a.joinBusiness((await a.createJoinLink(owner.businessId, 'manager', null))!, { name: 'M', email: email(), password })
  assert.ok(typeof manager === 'object')
  assert.equal(await a.createResetLink(other.businessId, manager), null)
  assert.equal(await a.createResetLink(owner.businessId, owner), null)
  const before = await a.createSession(manager.userId, manager.businessId), link = (await a.createResetLink(owner.businessId, manager))!
  assert.deepEqual(await a.resetPassword(link, 'another password'), manager)
  assert.equal(await a.readSession(before), null)
  assert.equal(await a.resetPassword(link, 'third password'), null)
  await a.removeMember(other.businessId, manager.userId)
  assert.ok(await session(manager))
  await a.removeMember(owner.businessId, owner.userId)
  assert.ok(await session(owner))
})

test('trial, paid and free plans follow their dates', async () => {
  const who = await newBusiness(), plan = async () => (await session(who))?.plan
  assert.equal(await plan(), 'business')
  await rows(`update businesses set trial_until = '2020-01-01' where id = $1`, [who.businessId])
  assert.equal(await plan(), 'free')
  await activatePlan(who.businessId, 'pro')
  assert.equal(await plan(), 'pro')
  const until = async () => (await rows<{ d: string }>('select plan_until as d from businesses where id = $1', [who.businessId]))[0].d
  const first = await until()
  await activatePlan(who.businessId, 'pro')
  assert.ok(await until() > first)
  await rows(`update businesses set plan_until = '2020-01-01' where id = $1`, [who.businessId])
  assert.equal(await plan(), 'free')
  await endPlan(who.businessId)
  assert.equal(await plan(), 'free')
})
