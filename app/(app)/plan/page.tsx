import { getBusiness } from '../../../lib/data/business.ts'
import { quotationsThisMonth } from '../../../lib/data/quotations.ts'
import { today } from '../../../lib/i18n.ts'
import { FREE_QUOTATIONS, planDetails } from '../../../lib/plans.ts'
import { getI18n, requireRole, titled } from '../../../lib/session.ts'
import { ActionButton } from '../../ui/forms.tsx'
import { Plans } from '../../ui/plans.tsx'
import { requestPlanAction } from '../actions.ts'

export const generateMetadata = titled('প্ল্যান', 'Plan', 'प्लान')

export default async function PlanPage() {
  const { businessId, plan } = await requireRole('owner'), i = await getI18n(), { t, number, longDate } = i, names = planDetails(i)
  const [b, used] = await Promise.all([getBusiness(businessId), quotationsThisMonth(businessId)]), paid = b.plan !== 'free' && (!b.plan_until || b.plan_until >= today()), trial = !paid && b.trial_until >= today()
  return (
    <>
      <h1>{t('প্ল্যান', 'Plan', 'प्लान')}</h1>
      <p>{trial ? t(`${longDate(b.trial_until)} পর্যন্ত সবকিছু ফ্রি। তারপর ফ্রি প্ল্যানে চলে যাবে, তোমার তথ্য থেকে যাবে।`, `Everything is free until ${longDate(b.trial_until)}. After that you move to the Free plan and keep your data.`, `${longDate(b.trial_until)} तक सब कुछ फ़्री है। उसके बाद आप फ़्री प्लान में चले जाएँगे और आपकी जानकारी बनी रहेगी।`)
        : paid ? b.plan_until && t(`${names[plan].name} প্ল্যান ${longDate(b.plan_until)} পর্যন্ত চালু আছে।`, `The ${names[plan].name} plan runs until ${longDate(b.plan_until)}.`, `${names[plan].name} प्लान ${longDate(b.plan_until)} तक चालू है।`)
        : t(`এ মাসে ${number(FREE_QUOTATIONS)}টার মধ্যে ${number(Math.min(used, FREE_QUOTATIONS))}টা কোটেশন হয়েছে।`, `${Math.min(used, FREE_QUOTATIONS)} of ${FREE_QUOTATIONS} quotations used this month.`, `इस महीने ${number(FREE_QUOTATIONS)} में से ${number(Math.min(used, FREE_QUOTATIONS))} कोटेशन बने।`)}</p>
      {b.requested_plan && <section className="panel"><p><b>{t(`${names[b.requested_plan].name} প্ল্যানের অনুরোধ পাঠানো হয়েছে।`, `You asked for the ${names[b.requested_plan].name} plan.`, `आपने ${names[b.requested_plan].name} प्लान माँगा है।`)}</b> {t('আমরা যোগাযোগ করে চালু করে দেব। এখনও কোনো টাকা কাটেনি।', 'We will contact you to turn it on. Nothing has been charged.', 'इसे चालू करने के लिए हम आपसे संपर्क करेंगे। अभी कोई पैसा नहीं कटा है।')}</p><ActionButton label={t('অনুরোধ বাতিল', 'Cancel request', 'अनुरोध रद्द करें')} action={requestPlanAction.bind(null, '')} /></section>}
      <Plans i={i} current={trial ? undefined : plan} action={p => !trial && p === plan ? <b>{t('এখন এটাই চলছে', 'Your current plan', 'आपका मौजूदा प्लान')}</b> : p !== 'free' && b.requested_plan !== p && <ActionButton className="button primary" label={t('এটা চাই', 'Ask for this', 'यह चाहिए')} action={requestPlanAction.bind(null, p)} />} />
    </>
  )
}
