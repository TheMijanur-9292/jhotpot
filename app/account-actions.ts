'use server'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { changePassword, joinBusiness, logIn, resetPassword, signUp } from '../lib/accounts.ts'
import type { Lang } from '../lib/i18n.ts'
import { text } from '../lib/input.ts'
import { currentSession, getI18n, startSession, stopSession } from '../lib/session.ts'
import type { State } from '../lib/state.ts'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const password = (form: FormData, name = 'password') => String(form.get(name) ?? '').slice(0, 200)
const email = (form: FormData) => text(form, 'email', 200).toLowerCase()

async function check(values: { name?: string; email?: string }, secret: string) {
  const { t } = await getI18n()
  if (values.name === '') return t('তোমার নাম দাও।', 'Enter your name.')
  if (values.email !== undefined && !EMAIL.test(values.email)) return t('ইমেলটা ঠিক নেই, আবার দেখো।', 'Check the email address.')
  if (secret.length < 10) return t('পাসওয়ার্ড অন্তত ১০ অক্ষরের হতে হবে।', 'The password needs at least 10 characters.')
}

export async function signUpAction(_: State, form: FormData): Promise<State> {
  const { t } = await getI18n(), values = { business: text(form, 'business'), name: text(form, 'name'), email: email(form) }
  if (!values.business) return { error: t('ব্যবসার নাম দাও।', 'Enter the business name.'), values }
  const error = await check(values, password(form))
  if (error) return { error, values }
  const created = await signUp({ ...values, password: password(form) })
  if (!created) return { error: t('এই ইমেল দিয়ে আগেই অ্যাকাউন্ট আছে। লগইন করো।', 'This email already has an account. Log in instead.'), values }
  await startSession(created.userId, created.businessId)
  redirect('/home')
}

export async function logInAction(_: State, form: FormData): Promise<State> {
  const { t } = await getI18n(), values = { email: email(form) }, result = await logIn(values.email, password(form))
  if (result === 'locked') return { error: t('অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করো।', 'Too many wrong tries. Try again in 15 minutes.'), values }
  if (result === 'wrong') return { error: t('ইমেল বা পাসওয়ার্ড মিলছে না।', 'The email or password is wrong.'), values }
  await startSession(result.userId, result.businessId)
  redirect('/home')
}

export async function joinAction(token: string, _: State, form: FormData): Promise<State> {
  const { t } = await getI18n(), values = { name: text(form, 'name'), email: email(form) }, error = await check(values, password(form))
  if (error) return { error, values }
  const joined = await joinBusiness(token, { ...values, password: password(form) })
  if (joined === 'expired') return { error: t('লিঙ্কটা আর কাজ করছে না। মালিকের কাছে নতুন লিঙ্ক চাও।', 'This link no longer works. Ask the owner for a new one.'), values }
  if (joined === 'taken') return { error: t('এই ইমেল বা এই কর্মচারীর লগইন আগেই আছে।', 'This email or this employee already has a login.'), values }
  await startSession(joined.userId, joined.businessId)
  redirect('/home')
}

export async function resetAction(token: string, _: State, form: FormData): Promise<State> {
  const error = await check({}, password(form))
  if (error) return { error }
  const done = await resetPassword(token, password(form))
  if (!done) return { error: (await getI18n()).t('লিঙ্কটা আর কাজ করছে না। নতুন লিঙ্ক চাও।', 'This link no longer works. Ask for a new one.') }
  await startSession(done.userId, done.businessId)
  redirect('/home')
}

export async function changePasswordAction(_: State, form: FormData): Promise<State> {
  const session = await currentSession(), { t } = await getI18n()
  if (!session) redirect('/login')
  const error = await check({}, password(form))
  if (error) return { error }
  if (!await changePassword(session.userId, password(form, 'current'), password(form))) return { error: t('এখনকার পাসওয়ার্ডটা মিলছে না।', 'The current password is wrong.') }
  await startSession(session.userId, session.businessId)
  return { saved: t('পাসওয়ার্ড বদলেছে। অন্য সব ফোন থেকে লগআউট হয়ে গেছে।', 'Password changed. Other devices are logged out.') }
}

export async function logOutAction() {
  await stopSession()
  redirect('/login')
}

export async function setLanguageAction(lang: Lang) {
  ;(await cookies()).set('jhotpot_lang', lang === 'en' ? 'en' : 'bn', { path: '/', maxAge: 365 * 86400, sameSite: 'lax' })
}
