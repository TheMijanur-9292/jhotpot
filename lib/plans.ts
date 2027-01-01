import type { I18n } from './i18n.ts'

export type Plan = 'free' | 'pro' | 'business'

// The one place for prices and limits. The homepage, the plan page and the checks all read it.
export const PRICES: Record<Plan, number> = { free: 0, pro: 199, business: 499 }
export const FREE_QUOTATIONS = 5
export const TRIAL_DAYS = 30

export const canUseEvents = (plan: Plan) => plan !== 'free'
export const canUseStaff = (plan: Plan) => plan === 'business'

export const planDetails = ({ t, number }: I18n): Record<Plan, { name: string; points: string[] }> => ({
  free: { name: t('ফ্রি', 'Free', 'फ़्री'), points: [t(`মাসে ${number(FREE_QUOTATIONS)}টা কোটেশন`, `${FREE_QUOTATIONS} quotations a month`, `महीने में ${number(FREE_QUOTATIONS)} कोटेशन`), t('কাস্টমার তালিকা', 'Customer list', 'ग्राहकों की सूची'), t('মেনু ও রেট', 'Menu and rates', 'मेनू और रेट')] },
  pro: { name: t('প্রো', 'Pro', 'प्रो'), points: [t('যত খুশি কোটেশন', 'Unlimited quotations', 'जितने चाहें उतने कोटेशन'), t('অনুষ্ঠান, খরচ আর বাকির হিসেব', 'Events, expenses and dues', 'कार्यक्रम, ख़र्च और बाक़ी का हिसाब'), t('কোটেশনে নিজের লোগো', 'Your logo on quotations', 'कोटेशन पर आपका लोगो')] },
  business: { name: t('ব্যবসা', 'Business', 'बिज़नेस'), points: [t('প্রো-র সবকিছু', 'Everything in Pro', 'प्रो का सब कुछ'), t('কর্মচারী, ডিউটি, হাজিরা, মজুরি', 'Employees, duties, attendance, wages', 'कर्मचारी, ड्यूटी, हाज़िरी, मज़दूरी'), t('অনুষ্ঠান ধরে লাভ', 'Profit per event', 'हर कार्यक्रम का मुनाफ़ा'), t('ম্যানেজার ও কর্মচারীর লগইন', 'Manager and employee logins', 'मैनेजर और कर्मचारी के लॉगिन')] },
})
