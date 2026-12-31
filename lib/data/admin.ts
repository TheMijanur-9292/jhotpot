// Across all businesses. Only for pages that start with requireAdmin().
import { isUuid, rows } from '../db.ts'
import { today } from '../i18n.ts'
import type { Plan } from '../plans.ts'

export type Tenant = {
  id: string; name: string; phone: string; owner: string; email: string; joined: string; plan: Plan; plan_until: string | null
  trial_until: string; requested_plan: Plan | null; effective: Plan; quotations: number; employees: number
}

/** A paid plan while it lasts, then the trial, then free. $n is today's date. */
export const effectivePlan = (n: number) =>
  `case when b.plan <> 'free' and (b.plan_until is null or b.plan_until >= $${n}) then b.plan when b.trial_until >= $${n} then 'business' else 'free' end`

export const listTenants = () => rows<Tenant>(`select b.id, b.name, b.phone, u.name as owner, u.email, (b.created_at at time zone 'Asia/Kolkata')::date as joined,
    b.plan, b.plan_until, b.trial_until, b.requested_plan, ${effectivePlan(1)} as effective,
    (select count(*)::int from quotations where business_id = b.id) as quotations, (select count(*)::int from employees where business_id = b.id and active) as employees
  from businesses b join memberships m on m.business_id = b.id and m.role = 'owner' join users u on u.id = m.user_id
  order by b.requested_plan is null, b.created_at desc limit 500`, [today()])

/** Adds a month to the plan, from today or from the day it runs out if that is later. */
export const activatePlan = async (businessId: string, plan: Exclude<Plan, 'free'>) =>
  isUuid(businessId) ? rows(`update businesses set plan_until = (case when plan = $2 then greatest(coalesce(plan_until, $3), $3) else $3::date end + interval '1 month')::date,
    plan = $2, requested_plan = null where id = $1`, [businessId, plan, today()]) : []
export const endPlan = async (businessId: string) =>
  isUuid(businessId) ? rows(`update businesses set plan = 'free', plan_until = null, requested_plan = null where id = $1`, [businessId]) : []
