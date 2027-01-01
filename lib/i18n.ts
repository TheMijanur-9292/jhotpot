export const LANGUAGES = { en: 'English', bn: 'বাংলা', hi: 'हिन्दी' } as const
export type Lang = keyof typeof LANGUAGES
export const DEFAULT_LANG: Lang = 'en'
export const toLang = (value: unknown): Lang => typeof value === 'string' && Object.hasOwn(LANGUAGES, value) ? value as Lang : DEFAULT_LANG
export type Labels = Record<string, readonly [bn: string, en: string, hi: string]>

const LOCALES: Record<Lang, string> = { en: 'en-IN', bn: 'bn-IN-u-nu-beng', hi: 'hi-IN-u-nu-latn' }

const parts = (day: string) => { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) }

/** Text, numbers and dates in the chosen language. Works on the server and in the browser. */
export function i18n(lang: Lang) {
  const locale = LOCALES[lang]
  const t = (bn: string, en: string, hi: string) => ({ bn, en, hi })[lang]
  const number = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 2 })
  const label = (labels: Labels, key: string) => { const l = labels[key]; return l ? t(...l) : key }
  return {
    lang, t, number, label,
    plain: (value: number) => value.toLocaleString(locale, { useGrouping: false }),
    money: (value: number) => (value < 0 ? '−' : '') + '₹' + number(Math.abs(value)),
    options: (labels: Labels) => Object.fromEntries(Object.keys(labels).map(key => [key, label(labels, key)])),
    date: (day: string) => parts(day).toLocaleDateString(locale, { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }),
    longDate: (day: string) => parts(day).toLocaleDateString(locale, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' }),
    away: (day: string) => {
      const n = daysBetween(today(), day)
      if (n === 0) return t('আজ', 'Today', 'आज')
      if (n === 1) return t('কাল', 'Tomorrow', 'कल')
      return n > 0 ? t(`${number(n)} দিন পরে`, `In ${n} days`, `${number(n)} दिन बाद`) : t(`${number(-n)} দিন আগে`, `${-n} ${n === -1 ? 'day' : 'days'} ago`, `${number(-n)} दिन पहले`)
    },
    guests: (n: number) => t(`${number(n)} জন`, `${number(n)} ${n === 1 ? 'guest' : 'guests'}`, `${number(n)} लोग`),
  }
}
export type I18n = ReturnType<typeof i18n>

/** Today in India, wherever the server runs. */
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
export const daysBetween = (a: string, b: string) => Math.round((parts(b).getTime() - parts(a).getTime()) / 86_400_000)
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parts(s).getTime()) && parts(s).toISOString().startsWith(s)

export const EVENT_TYPES = {
  wedding: ['বিয়ে', 'Wedding', 'शादी'], reception: ['বৌভাত', 'Reception', 'रिसेप्शन'], annaprashan: ['অন্নপ্রাশন', 'Annaprashan', 'अन्नप्राशन'], birthday: ['জন্মদিন', 'Birthday', 'जन्मदिन'],
  shraddha: ['শ্রাদ্ধ', 'Shraddha', 'श्राद्ध'], corporate: ['অফিস', 'Corporate', 'ऑफ़िस'], other: ['অন্য অনুষ্ঠান', 'Other event', 'अन्य कार्यक्रम'],
} satisfies Labels
export const SLOTS = { morning: ['সকাল', 'Morning', 'सुबह'], noon: ['দুপুর', 'Lunch', 'दोपहर'], night: ['রাত', 'Dinner', 'रात'] } satisfies Labels
export const STATUSES = { draft: ['খসড়া', 'Draft', 'ड्राफ़्ट'], sent: ['পাঠানো', 'Sent', 'भेजा गया'], confirmed: ['পাকা', 'Confirmed', 'पक्का'], cancelled: ['বাতিল', 'Cancelled', 'रद्द'] } satisfies Labels
export const JOBS = { cook: ['রাঁধুনি', 'Cook', 'रसोइया'], server: ['পরিবেশক', 'Server', 'परोसने वाला'], helper: ['হেল্পার', 'Helper', 'हेल्पर'], driver: ['ড্রাইভার', 'Driver', 'ड्राइवर'], manager: ['ম্যানেজার', 'Manager', 'मैनेजर'] } satisfies Labels
export const PAY_TYPES = { day: ['দিনে', 'a day', 'प्रति दिन'], month: ['মাসে', 'a month', 'प्रति माह'] } satisfies Labels
export const ATTENDANCE = { present: ['উপস্থিত', 'Present', 'उपस्थित'], half: ['হাফ ডে', 'Half day', 'आधा दिन'], absent: ['অনুপস্থিত', 'Absent', 'अनुपस्थित'] } satisfies Labels
export const ROLES = { owner: ['মালিক', 'Owner', 'मालिक'], manager: ['ম্যানেজার', 'Manager', 'मैनेजर'], employee: ['কর্মচারী', 'Employee', 'कर्मचारी'] } satisfies Labels
