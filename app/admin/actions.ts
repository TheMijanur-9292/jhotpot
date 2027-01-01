'use server'
import { revalidatePath } from 'next/cache'
import { createResetLink } from '../../lib/accounts.ts'
import { activatePlan, endPlan } from '../../lib/data/admin.ts'
import { getI18n, requireAdmin, siteUrl } from '../../lib/session.ts'
import type { State } from '../../lib/state.ts'

export async function setPlanAction(businessId: string, plan: string): Promise<State> {
  await requireAdmin()
  if (plan === 'pro' || plan === 'business') await activatePlan(businessId, plan)
  else await endPlan(businessId)
  revalidatePath('/admin')
  return {}
}
export async function ownerResetLinkAction(businessId: string): Promise<State> {
  await requireAdmin()
  const token = await createResetLink(businessId, 'owner'), { t } = await getI18n()
  return token ? { link: await siteUrl(`/reset/${token}`), saved: t('মালিক সত্যিই চেয়েছে কি না ফোনে জেনে তবেই পাঠাও।', 'Confirm by phone that the owner asked before you send it.', 'भेजने से पहले फ़ोन पर पक्का करें कि मालिक ने ही माँगा है।') } : { error: t('পাওয়া যায়নি।', 'Not found.', 'नहीं मिला।') }
}
