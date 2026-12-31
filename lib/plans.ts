import type { I18n } from './i18n.ts'

export type Plan = 'free' | 'pro' | 'business'

// The one place for prices and limits. The homepage, the plan page and the checks all read it.
export const PRICES: Record<Plan, number> = { free: 0, pro: 199, business: 499 }
export const FREE_QUOTATIONS = 5
export const TRIAL_DAYS = 30

export const canUseEvents = (plan: Plan) => plan !== 'free'
export const canUseStaff = (plan: Plan) => plan === 'business'

export const planDetails = ({ t, number }: I18n): Record<Plan, { name: string; points: string[] }> => ({
  free: { name: t('ফ্রি', 'Free'), points: [t(`মাসে ${number(FREE_QUOTATIONS)}টা কোটেশন`, `${FREE_QUOTATIONS} quotations a month`), t('কাস্টমার তালিকা', 'Customer list'), t('মেনু ও রেট', 'Menu and rates')] },
  pro: { name: t('প্রো', 'Pro'), points: [t('যত খুশি কোটেশন', 'Unlimited quotations'), t('অনুষ্ঠান, খরচ আর বাকির হিসেব', 'Events, expenses and dues'), t('কোটেশনে নিজের লোগো', 'Your logo on quotations')] },
  business: { name: t('ব্যবসা', 'Business'), points: [t('প্রো-র সবকিছু', 'Everything in Pro'), t('কর্মচারী, ডিউটি, হাজিরা, মজুরি', 'Employees, duties, attendance, wages'), t('অনুষ্ঠান ধরে লাভ', 'Profit per event'), t('ম্যানেজার ও কর্মচারীর লগইন', 'Manager and employee logins')] },
})
