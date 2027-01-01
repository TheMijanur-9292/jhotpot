import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { createSession, endSession, readSession, SESSION_DAYS, type Role, type Session } from './accounts.ts'
import { i18n, toLang } from './i18n.ts'
import { canUseEvents, canUseStaff } from './plans.ts'

const COOKIE = 'jhotpot_session'

export const currentSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(COOKIE)?.value
  return token ? readSession(token) : null
})

/** Every page and action starts here. A layout check alone would not protect them. */
export async function requireRole(...allowed: Role[]): Promise<Session> {
  const session = await currentSession()
  if (!session) redirect('/login')
  if (session.role !== 'owner' && !canUseStaff(session.plan)) redirect('/paused')
  if (!allowed.includes(session.role)) redirect('/home')
  return session
}

/** For actions behind a plan. Pages show the Locked notice instead of leaving. */
export async function requireEvents() {
  const session = await requireRole('owner', 'manager')
  if (!canUseEvents(session.plan)) redirect('/plan')
  return session
}
export async function requireStaff(...allowed: Role[]) {
  const session = await requireRole(...allowed)
  if (!canUseStaff(session.plan)) redirect('/plan')
  return session
}

export async function requireAdmin(): Promise<Session> {
  const session = await currentSession()
  if (!session?.isAdmin) redirect('/home')
  return session
}

export const getI18n = cache(async () => i18n(toLang((await cookies()).get('jhotpot_lang')?.value)))

/** Absolute address for links that are sent to people. */
export async function siteUrl(path: string) {
  const h = await headers()
  const base = process.env.SITE_URL ?? `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('x-forwarded-host') ?? h.get('host')}`
  return new URL(path, base).toString()
}

export async function startSession(userId: string, businessId: string) {
  const token = await createSession(userId, businessId)
  ;(await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_DAYS * 86400,
  })
}

export async function stopSession() {
  const store = await cookies()
  const token = store.get(COOKIE)?.value
  if (token) await endSession(token)
  store.delete(COOKIE)
}

/** export const generateMetadata = titled('মেনু', 'Menu', 'मेनू') */
export const titled = (bn: string, en: string, hi: string) => async () => ({ title: (await getI18n()).t(bn, en, hi) })
