'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createJoinLink, createResetLink, removeMember } from '../../lib/accounts.ts'
import * as business from '../../lib/data/business.ts'
import * as customers from '../../lib/data/customers.ts'
import * as employees from '../../lib/data/employees.ts'
import * as events from '../../lib/data/events.ts'
import * as quotations from '../../lib/data/quotations.ts'
import { ATTENDANCE, EVENT_TYPES, JOBS, PAY_TYPES, SLOTS, STATUSES, isDay, today } from '../../lib/i18n.ts'
import { amount, oneOf, phone, text, whole } from '../../lib/input.ts'
import type { Item } from '../../lib/money.ts'
import { getI18n, requireEvents, requireRole, requireStaff, siteUrl } from '../../lib/session.ts'
import type { State } from '../../lib/state.ts'

// Everything on screen can depend on what an action changed (dues, counts, duties).
const refresh = () => revalidatePath('/', 'layout')
const t = async (bn: string, en: string, hi: string) => (await getI18n()).t(bn, en, hi)
const saved = async (): Promise<State> => { refresh(); return { saved: await t('সেভ হয়েছে।', 'Saved.', 'सेव हो गया।') } }
const values = (form: FormData, ...keys: string[]) => Object.fromEntries(keys.map(key => [key, text(form, key, 3000)]))
const badAmount = () => t('টাকাটা শুধু সংখ্যায় লেখো, যেমন ৪৫০।', 'Write the amount in numbers, such as 450.', 'रकम सिर्फ़ अंकों में लिखें, जैसे 450।')

/* Customers */
export async function saveCustomerAction(id: string | null, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireRole('owner', 'manager'), number = phone(text(form, 'phone', 30)), name = text(form, 'name')
  const back = values(form, 'name', 'phone', 'address', 'note')
  if (!name) return { error: await t('কাস্টমারের নাম দাও।', 'Enter the customer’s name.', 'ग्राहक का नाम लिखें।'), values: back }
  if (number === null) return { error: await t('ফোন নম্বরটা ঠিক নেই।', 'Check the phone number.', 'फ़ोन नंबर जाँच लें।'), values: back }
  const savedId = await customers.saveCustomer(businessId, id, { name, phone: number, address: text(form, 'address', 300), note: text(form, 'note', 1000) })
  if (!savedId) return { error: await t('এই কাস্টমারকে পাওয়া যায়নি।', 'This customer was not found.', 'यह ग्राहक नहीं मिला।'), values: back }
  refresh()
  redirect(`/customers/${savedId}`)
}
export async function deleteCustomerAction(id: string): Promise<State> {
  const { businessId } = await requireRole('owner', 'manager')
  if (!await customers.deleteCustomer(businessId, id)) return { error: await t('এই কাস্টমারের কোটেশন আছে, তাই মোছা যাবে না।', 'This customer has quotations, so it cannot be deleted.', 'इस ग्राहक के कोटेशन हैं, इसलिए इसे हटाया नहीं जा सकता।') }
  refresh()
  redirect('/customers')
}

/* Quotations */
export async function saveQuotationAction(id: string | null, _: State, form: FormData): Promise<State> {
  const { businessId, plan } = await requireRole('owner', 'manager')
  const customerId = text(form, 'customer'), newName = text(form, 'new_name'), newPhone = phone(text(form, 'new_phone', 30))
  if (customerId === 'new' ? !newName : !customerId) return { error: await t('কাস্টমার বেছে নাও বা নতুন নাম দাও।', 'Choose a customer or enter a new name.', 'ग्राहक चुनें या नया नाम लिखें।') }
  if (customerId === 'new' && newPhone === null) return { error: await t('ফোন নম্বরটা ঠিক নেই।', 'Check the phone number.', 'फ़ोन नंबर जाँच लें।') }
  const event_date = text(form, 'event_date'), guests = whole(text(form, 'guests'))
  if (!isDay(event_date)) return { error: await t('অনুষ্ঠানের তারিখ দাও।', 'Enter the event date.', 'कार्यक्रम की तारीख़ लिखें।') }
  if (guests === null) return { error: await t('অতিথির সংখ্যা দাও।', 'Enter the number of guests.', 'मेहमानों की संख्या लिखें।') }
  const names = form.getAll('item_name').map(String), quantities = form.getAll('item_quantity').map(String), rates = form.getAll('item_rate').map(String), perPlate = form.getAll('item_per_plate').map(String)
  const items: Item[] = []
  for (const [n, raw] of names.slice(0, 100).entries()) {
    const name = raw.normalize('NFC').trim().slice(0, 200), quantity = amount(quantities[n] ?? ''), rate = amount(rates[n] ?? '')
    if (!name && !rate) continue
    if (!name || quantity === null || rate === null) return { error: await t(`${n + 1} নম্বর লাইনে নাম, সংখ্যা আর দর ঠিক করে দাও।`, `Check the name, quantity and rate on line ${n + 1}.`, `लाइन ${n + 1} में नाम, संख्या और रेट जाँच लें।`) }
    items.push({ name, quantity, rate, per_plate: perPlate[n] === '1' })
  }
  if (!items.length) return { error: await t('অন্তত একটা জিনিস যোগ করো।', 'Add at least one item.', 'कम से कम एक चीज़ जोड़ें।') }
  const discount = amount(text(form, 'discount') || '0'), advance = amount(text(form, 'advance') || '0'), discount_is_percent = form.get('discount_is_percent') === '1'
  if (discount === null || advance === null) return { error: await badAmount() }
  if (discount_is_percent && discount > 100) return { error: await t('ছাড় ১০০%-এর বেশি হতে পারে না।', 'The discount cannot be over 100%.', 'छूट 100% से ज़्यादा नहीं हो सकती।') }
  const result = await quotations.saveQuotation(businessId, plan, id, {
    customer: customerId === 'new' ? { name: newName, phone: newPhone ?? '' } : { id: customerId },
    event_type: oneOf(EVENT_TYPES, text(form, 'event_type')) ?? 'other', event_date, slot: oneOf(SLOTS, text(form, 'slot')) ?? 'night', guests,
    venue: text(form, 'venue', 200), discount, discount_is_percent, advance, terms: text(form, 'terms', 3000), items,
  })
  if (result === 'limit') return { error: await t('ফ্রি প্ল্যানে এ মাসের কোটেশন শেষ। আরও বানাতে প্ল্যান বদলাও।', 'This month’s free quotations are used up. Change the plan to make more.', 'इस महीने के फ़्री कोटेशन ख़त्म हो गए। और बनाने के लिए प्लान बदलें।') }
  if (result === 'missing') return { error: await t('কোটেশন বা কাস্টমার পাওয়া যায়নি।', 'The quotation or customer was not found.', 'कोटेशन या ग्राहक नहीं मिला।') }
  refresh()
  redirect(`/quotations/${result.id}`)
}
export async function setStatusAction(id: string, status: string): Promise<State> {
  const { businessId } = await requireRole('owner', 'manager'), valid = oneOf(STATUSES, status)
  if (valid) await quotations.setStatus(businessId, id, valid)
  refresh()
  return {}
}
export async function deleteQuotationAction(id: string): Promise<State> {
  const { businessId } = await requireRole('owner', 'manager')
  if (!await quotations.deleteQuotation(businessId, id)) return { error: await t('এতে টাকা বা খরচ লেখা আছে, তাই মোছা যাবে না। দরকার হলে বাতিল করো।', 'Payments or expenses are recorded, so it cannot be deleted. Cancel it instead.', 'इसमें भुगतान या ख़र्च दर्ज है, इसलिए इसे हटाया नहीं जा सकता। ज़रूरत हो तो रद्द करें।') }
  refresh()
  redirect('/quotations')
}

/* Events */
export async function assignAction(eventId: string, employeeId: string, on: boolean): Promise<State> {
  const { businessId } = await requireStaff('owner', 'manager')
  await events.assign(businessId, eventId, employeeId, on)
  refresh()
  return {}
}
export async function setStaffNeededAction(id: string, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireEvents(), n = whole(text(form, 'staff_needed'), 1000)
  if (n === null) return { error: await t('কতজন লাগবে সেটা সংখ্যায় লেখো।', 'Write how many people you need.', 'कितने लोग चाहिए, यह अंकों में लिखें।') }
  await events.setStaffNeeded(businessId, id, n)
  return saved()
}
export async function addReceiptAction(id: string, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireEvents(), money = amount(text(form, 'amount')), day = text(form, 'day')
  if (!money || !isDay(day)) return { error: await badAmount(), values: values(form, 'amount', 'day') }
  await events.addReceipt(businessId, id, day, money)
  return saved()
}
export async function addExpenseAction(id: string, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireEvents(), money = amount(text(form, 'amount')), description = text(form, 'description')
  if (!money || !description) return { error: await t('কীসের খরচ আর কত টাকা, দুটোই দাও।', 'Enter what it was for and the amount.', 'किस चीज़ का ख़र्च और कितनी रकम, दोनों लिखें।'), values: values(form, 'amount', 'description') }
  await events.addExpense(businessId, id, description, money)
  return saved()
}
export async function deleteReceiptAction(id: string): Promise<State> { await events.deleteReceipt((await requireRole('owner')).businessId, id); refresh(); return {} }
export async function deleteExpenseAction(id: string): Promise<State> { await events.deleteExpense((await requireEvents()).businessId, id); refresh(); return {} }

/* Employees. Only the owner sees or changes pay. */
export async function saveEmployeeAction(id: string | null, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireStaff('owner'), name = text(form, 'name'), number = phone(text(form, 'phone', 30)), wage = amount(text(form, 'wage'))
  const back = values(form, 'name', 'phone', 'job', 'pay_type', 'wage')
  if (!name) return { error: await t('কর্মচারীর নাম দাও।', 'Enter the employee’s name.', 'कर्मचारी का नाम लिखें।'), values: back }
  if (number === null) return { error: await t('ফোন নম্বরটা ঠিক নেই।', 'Check the phone number.', 'फ़ोन नंबर जाँच लें।'), values: back }
  if (wage === null) return { error: await badAmount(), values: back }
  const savedId = await employees.saveEmployee(businessId, id, { name, phone: number, wage, job: oneOf(JOBS, text(form, 'job')) ?? 'helper', pay_type: oneOf(PAY_TYPES, text(form, 'pay_type')) ?? 'day' })
  if (!savedId) return { error: await t('এই কর্মচারীকে পাওয়া যায়নি।', 'This employee was not found.', 'यह कर्मचारी नहीं मिला।'), values: back }
  refresh()
  redirect(`/employees/${savedId}`)
}
export async function setActiveAction(id: string, active: boolean): Promise<State> { await employees.setActive((await requireStaff('owner')).businessId, id, active); refresh(); return {} }
export async function deleteEmployeeAction(id: string): Promise<State> {
  const { businessId } = await requireStaff('owner')
  if (!await employees.deleteEmployee(businessId, id)) return { error: await t('এর হাজিরা, টাকা, ডিউটি বা লগইন আছে, তাই মোছা যাবে না। "কাজ ছেড়েছে" করে দাও।', 'There is attendance, pay, a duty or a login, so it cannot be deleted. Mark as left instead.', 'इसकी हाज़िरी, भुगतान, ड्यूटी या लॉगिन मौजूद है, इसलिए इसे हटाया नहीं जा सकता। इसके बजाय "काम छोड़ दिया" चुनें।') }
  refresh()
  redirect('/employees')
}
export async function payEmployeeAction(id: string, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireStaff('owner'), money = amount(text(form, 'amount')), day = text(form, 'day')
  if (!money || !isDay(day)) return { error: await badAmount(), values: values(form, 'amount', 'day') }
  await employees.payEmployee(businessId, id, day, money)
  return saved()
}
export async function deleteStaffPaymentAction(id: string): Promise<State> { await employees.deleteStaffPayment((await requireStaff('owner')).businessId, id); refresh(); return {} }
export async function markAttendanceAction(day: string, _: State, form: FormData): Promise<State> {
  const { businessId } = await requireStaff('owner', 'manager')
  if (!isDay(day) || day > today()) return { error: await t('আগামী দিনের হাজিরা দেওয়া যায় না।', 'Attendance cannot be marked for a future day.', 'आने वाले दिन की हाज़िरी नहीं लगाई जा सकती।') }
  const marks = []
  for (const id of form.getAll('employee').map(String).slice(0, 1000)) {
    const overtime = Number(amount(text(form, `overtime-${id}`) || '0') ?? NaN)
    if (!(overtime <= 24)) return { error: await t('ওভারটাইম ০ থেকে ২৪ ঘণ্টার মধ্যে লেখো।', 'Overtime must be between 0 and 24 hours.', 'ओवरटाइम 0 से 24 घंटे के बीच लिखें।') }
    marks.push({ id, status: oneOf(ATTENDANCE, text(form, `status-${id}`)), overtime })
  }
  await employees.markAttendance(businessId, day, marks)
  return saved()
}

/* Menu, business, plan */
export async function saveMenuItemAction(_: State, form: FormData): Promise<State> {
  const { businessId } = await requireRole('owner', 'manager'), name = text(form, 'name'), rate = amount(text(form, 'rate'))
  if (!name || rate === null) return { error: name ? await badAmount() : await t('জিনিসের নাম দাও।', 'Enter the item name.', 'चीज़ का नाम लिखें।'), values: values(form, 'name', 'rate', 'per_plate') }
  await business.saveMenuItem(businessId, name, rate, form.get('per_plate') === '1')
  return saved()
}
export async function deleteMenuItemAction(id: string): Promise<State> { await business.deleteMenuItem((await requireRole('owner', 'manager')).businessId, id); refresh(); return {} }
export async function saveBusinessAction(_: State, form: FormData): Promise<State> {
  const { businessId } = await requireRole('owner'), name = text(form, 'name'), number = phone(text(form, 'phone', 30)), back = values(form, 'name', 'phone', 'address', 'terms')
  if (!name) return { error: await t('ব্যবসার নাম দাও।', 'Enter the business name.', 'व्यवसाय का नाम लिखें।'), values: back }
  if (number === null) return { error: await t('ফোন নম্বরটা ঠিক নেই।', 'Check the phone number.', 'फ़ोन नंबर जाँच लें।'), values: back }
  await business.saveBusiness(businessId, { name, phone: number, address: text(form, 'address', 300), terms: text(form, 'terms', 3000) })
  return saved()
}
export async function saveLogoAction(logo: string): Promise<State> {
  const { businessId } = await requireRole('owner')
  if (typeof logo !== 'string' || logo.length > 200_000 || !/^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)?$/.test(logo)) return { error: await t('এই ছবিটা নেওয়া গেল না।', 'This image cannot be used.', 'यह तस्वीर इस्तेमाल नहीं हो सकती।') }
  await business.saveLogo(businessId, logo)
  return saved()
}
export async function requestPlanAction(plan: string): Promise<State> {
  const { businessId } = await requireRole('owner')
  await business.requestPlan(businessId, plan === 'pro' || plan === 'business' ? plan : null)
  refresh()
  return {}
}

/* Team */
export async function joinLinkAction(_: State, form: FormData): Promise<State> {
  const { businessId } = await requireStaff('owner'), who = text(form, 'who')
  const token = who === 'manager' ? await createJoinLink(businessId, 'manager', null) : await createJoinLink(businessId, 'employee', who)
  if (!token) return { error: await t('এই কর্মচারীর লগইন আগেই আছে।', 'This employee already has a login.', 'इस कर्मचारी का लॉगिन पहले से है।') }
  return { link: await siteUrl(`/join/${token}`), saved: await t('লিঙ্কটা তাকে পাঠাও। ৭ দিন চলবে, একবারই কাজ করবে।', 'Send this link to them. It lasts 7 days and works once.', 'यह लिंक उन्हें भेजें। यह 7 दिन चलेगा और एक ही बार काम करेगा।') }
}
export async function resetLinkAction(userId: string): Promise<State> {
  const token = await createResetLink((await requireRole('owner')).businessId, { userId })
  return token ? { link: await siteUrl(`/reset/${token}`), saved: await t('লিঙ্কটা তাকে পাঠাও। ১ দিন চলবে।', 'Send this link to them. It lasts 1 day.', 'यह लिंक उन्हें भेजें। यह 1 दिन चलेगा।') } : { error: await t('পাওয়া যায়নি।', 'Not found.', 'नहीं मिला।') }
}
export async function removeMemberAction(userId: string): Promise<State> { await removeMember((await requireRole('owner')).businessId, userId); refresh(); return {} }
