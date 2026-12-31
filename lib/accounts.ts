import { createHash, randomBytes } from 'node:crypto'
import { isUuid, pgCode, rows, transaction } from './db.ts'
import { effectivePlan } from './data/admin.ts'
import { today, type ROLES } from './i18n.ts'
import { checkPassword, hashPassword } from './password.ts'
import type { Plan } from './plans.ts'

export type Role = keyof typeof ROLES
export type Session = {
  userId: string; userName: string; isAdmin: boolean
  businessId: string; businessName: string; role: Role; employeeId: string | null; plan: Plan
}

export const SESSION_DAYS = 30
const MAX_FAILURES = 8
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')
let decoy: Promise<string> | undefined

/** Creates the user, their business and the owner role together, or nothing. Null: the email is taken. */
export async function signUp(input: { name: string; business: string; email: string; password: string }) {
  const hash = await hashPassword(input.password)
  try {
    return await transaction(async db => {
      const user = await db.query('insert into users (name, email, password_hash) values ($1, $2, $3) returning id', [input.name, input.email, hash])
      const business = await db.query('insert into businesses (name) values ($1) returning id', [input.business])
      const ids = { userId: user.rows[0].id as string, businessId: business.rows[0].id as string }
      await db.query(`insert into memberships (user_id, business_id, role) values ($1, $2, 'owner')`, [ids.userId, ids.businessId])
      return ids
    })
  } catch (error) {
    if (pgCode(error) === '23505') return null
    throw error
  }
}

export async function logIn(email: string, password: string): Promise<{ userId: string; businessId: string } | 'wrong' | 'locked'> {
  const [{ failures }] = await rows<{ failures: number }>(
    `select count(*)::int as failures from login_failures where email = $1 and at > now() - interval '15 minutes'`, [email])
  if (failures >= MAX_FAILURES) return 'locked'

  const [user] = await rows<{ id: string; password_hash: string; business_id: string }>(
    `select u.id, u.password_hash, m.business_id from users u join memberships m on m.user_id = u.id
     where u.email = $1 order by m.created_at limit 1`, [email])
  // An unknown email costs the same time as a wrong password, so it cannot be told apart.
  const ok = await checkPassword(password, user?.password_hash ?? await (decoy ??= hashPassword(randomBytes(16).toString('hex'))))
  if (!user || !ok) {
    await rows('insert into login_failures (email) values ($1)', [email])
    return 'wrong'
  }
  await rows(`delete from login_failures where email = $1 or at < now() - interval '1 day'`, [email])
  return { userId: user.id, businessId: user.business_id }
}

/** Returns the token for the cookie. Only its hash is stored. */
export async function createSession(userId: string, businessId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url')
  await rows('delete from sessions where expires_at < now()')
  await rows(`insert into sessions (token_hash, user_id, business_id, expires_at) values ($1, $2, $3, now() + make_interval(days => $4))`,
    [hashToken(token), userId, businessId, SESSION_DAYS])
  return token
}

export async function readSession(token: string): Promise<Session | null> {
  const [session] = await rows<Session>(
    `select u.id as "userId", u.name as "userName", u.is_admin as "isAdmin", b.id as "businessId", b.name as "businessName",
       m.role, m.employee_id as "employeeId", ${effectivePlan(2)} as plan
     from sessions s join users u on u.id = s.user_id join businesses b on b.id = s.business_id
     join memberships m on m.user_id = s.user_id and m.business_id = s.business_id
     where s.token_hash = $1 and s.expires_at > now()`, [hashToken(token), today()])
  return session ?? null
}

export const endSession = (token: string) => rows('delete from sessions where token_hash = $1', [hashToken(token)])

export type Member = { userId: string; name: string; email: string; role: Role }
export const listMembers = (businessId: string) =>
  rows<Member>(`select u.id as "userId", u.name, u.email, m.role from memberships m join users u on u.id = m.user_id
    where m.business_id = $1 order by m.role <> 'owner', u.name`, [businessId])

/** Each login belongs to one business, so removing it frees the email for a later join. */
export const removeMember = async (businessId: string, userId: string) =>
  isUuid(userId) ? rows(`delete from users u using memberships m where m.user_id = u.id and m.business_id = $1 and u.id = $2 and m.role <> 'owner'`, [businessId, userId]) : []

/** A one-time link, valid 7 days, that lets somebody open their own login in this business. */
export async function createJoinLink(businessId: string, role: Exclude<Role, 'owner'>, employeeId: string | null): Promise<string | null> {
  if (role === 'employee' && !(employeeId && isUuid(employeeId))) return null
  const token = randomBytes(32).toString('base64url')
  const made = await rows(`insert into links (token_hash, kind, business_id, role, employee_id, expires_at)
    select $1, 'join', $2, $3, $4, now() + interval '7 days'
    where $4::uuid is null or exists (select 1 from employees e where e.business_id = $2 and e.id = $4 and e.active
      and not exists (select 1 from memberships m where m.employee_id = e.id)) returning kind`, [hashToken(token), businessId, role, role === 'employee' ? employeeId : null])
  return made.length ? token : null
}

/** A one-time password link, valid 1 day. whose: an owner can reset their team; the SaaS admin can reset an owner. */
export async function createResetLink(businessId: string, whose: { userId: string } | 'owner'): Promise<string | null> {
  const userId = whose === 'owner' ? null : whose.userId
  if (!isUuid(businessId) || (userId !== null && !isUuid(userId))) return null
  const token = randomBytes(32).toString('base64url')
  const made = await rows(`insert into links (token_hash, kind, business_id, user_id, expires_at)
    select $1, 'reset', m.business_id, m.user_id, now() + interval '1 day' from memberships m
    where m.business_id = $2 and case when $3::uuid is null then m.role = 'owner' else m.user_id = $3 and m.role <> 'owner' end returning kind`, [hashToken(token), businessId, userId])
  return made.length ? token : null
}

export const readLink = async (token: string, kind: 'join' | 'reset') =>
  (await rows<{ business: string; role: Role | null; name: string | null }>(`select b.name as business, l.role, coalesce(e.name, u.name) as name
    from links l join businesses b on b.id = l.business_id left join employees e on e.id = l.employee_id left join users u on u.id = l.user_id
    where l.token_hash = $1 and l.kind = $2 and l.expires_at > now()`, [hashToken(token), kind]))[0] ?? null

const TAKE_LINK = 'delete from links where token_hash = $1 and kind = $2 and expires_at > now() returning business_id, role, employee_id, user_id'

export async function joinBusiness(token: string, input: { name: string; email: string; password: string }): Promise<{ userId: string; businessId: string } | 'expired' | 'taken'> {
  const hash = await hashPassword(input.password)
  try {
    return await transaction(async db => {
      const link = (await db.query(TAKE_LINK, [hashToken(token), 'join'])).rows[0]
      if (!link) return 'expired'
      const userId = (await db.query('insert into users (name, email, password_hash) values ($1, $2, $3) returning id', [input.name, input.email, hash])).rows[0].id
      await db.query('insert into memberships (user_id, business_id, role, employee_id) values ($1, $2, $3, $4)', [userId, link.business_id, link.role, link.employee_id])
      return { userId, businessId: link.business_id }
    })
  } catch (error) {
    if (pgCode(error) === '23505') return 'taken' // rolled back, so the link still works with another email
    throw error
  }
}

/** Sets the password and ends every open session of that person. */
export async function resetPassword(token: string, password: string): Promise<{ userId: string; businessId: string } | null> {
  const hash = await hashPassword(password)
  return transaction(async db => {
    const link = (await db.query(TAKE_LINK, [hashToken(token), 'reset'])).rows[0]
    if (!link) return null
    const { email } = (await db.query('update users set password_hash = $2 where id = $1 returning email', [link.user_id, hash])).rows[0]
    await db.query('delete from sessions where user_id = $1', [link.user_id])
    await db.query('delete from login_failures where email = $1', [email])
    return { userId: link.user_id, businessId: link.business_id }
  })
}

export async function changePassword(userId: string, current: string, next: string): Promise<boolean> {
  const [user] = await rows<{ password_hash: string }>('select password_hash from users where id = $1', [userId])
  if (!user || !await checkPassword(current, user.password_hash)) return false
  await rows('update users set password_hash = $2 where id = $1', [userId, await hashPassword(next)])
  await rows('delete from sessions where user_id = $1', [userId])
  return true
}
