export type Lang = 'bn' | 'en'
export type Labels = Record<string, readonly [bn: string, en: string]>

const parts = (day: string) => { const [y, m, d] = day.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)) }

/** Text, numbers and dates in the chosen language. Works on the server and in the browser. */
export function i18n(lang: Lang) {
  const locale = lang === 'bn' ? 'bn-IN-u-nu-beng' : 'en-IN'
  const t = (bn: string, en: string) => lang === 'bn' ? bn : en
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
      if (n === 0) return t('আজ', 'Today')
      if (n === 1) return t('কাল', 'Tomorrow')
      return n > 0 ? t(`${number(n)} দিন পরে`, `In ${n} days`) : t(`${number(-n)} দিন আগে`, `${-n} days ago`)
    },
    guests: (n: number) => t(`${number(n)} জন`, `${number(n)} guests`),
  }
}
export type I18n = ReturnType<typeof i18n>

/** Today in India, wherever the server runs. */
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
export const daysBetween = (a: string, b: string) => Math.round((parts(b).getTime() - parts(a).getTime()) / 86_400_000)
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(parts(s).getTime()) && parts(s).toISOString().startsWith(s)

export const EVENT_TYPES = {
  wedding: ['বিয়ে', 'Wedding'], reception: ['বৌভাত', 'Reception'], annaprashan: ['অন্নপ্রাশন', 'Annaprashan'], birthday: ['জন্মদিন', 'Birthday'],
  shraddha: ['শ্রাদ্ধ', 'Shraddha'], corporate: ['অফিস', 'Corporate'], other: ['অন্য অনুষ্ঠান', 'Other event'],
} satisfies Labels
export const SLOTS = { morning: ['সকাল', 'Morning'], noon: ['দুপুর', 'Lunch'], night: ['রাত', 'Dinner'] } satisfies Labels
export const STATUSES = { draft: ['খসড়া', 'Draft'], sent: ['পাঠানো', 'Sent'], confirmed: ['পাকা', 'Confirmed'], cancelled: ['বাতিল', 'Cancelled'] } satisfies Labels
export const JOBS = { cook: ['রাঁধুনি', 'Cook'], server: ['পরিবেশক', 'Server'], helper: ['হেল্পার', 'Helper'], driver: ['ড্রাইভার', 'Driver'], manager: ['ম্যানেজার', 'Manager'] } satisfies Labels
export const PAY_TYPES = { day: ['দিনে', 'a day'], month: ['মাসে', 'a month'] } satisfies Labels
export const ATTENDANCE = { present: ['উপস্থিত', 'Present'], half: ['হাফ ডে', 'Half day'], absent: ['অনুপস্থিত', 'Absent'] } satisfies Labels
export const ROLES = { owner: ['মালিক', 'Owner'], manager: ['ম্যানেজার', 'Manager'], employee: ['কর্মচারী', 'Employee'] } satisfies Labels
