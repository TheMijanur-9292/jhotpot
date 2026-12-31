import { isUuid, rows } from '../db.ts'
import type { Plan } from '../plans.ts'

export type MenuItem = { id: string; name: string; rate: number; per_plate: boolean }
export type Business = {
  name: string; phone: string; address: string; terms: string; logo: string
  plan: Plan; plan_until: string | null; trial_until: string; requested_plan: Plan | null
}

export const getBusiness = async (businessId: string) =>
  (await rows<Business>('select name, phone, address, terms, logo, plan, plan_until, trial_until, requested_plan from businesses where id = $1', [businessId]))[0]

export const saveBusiness = (businessId: string, b: Pick<Business, 'name' | 'phone' | 'address' | 'terms'>) =>
  rows('update businesses set name = $2, phone = $3, address = $4, terms = $5 where id = $1', [businessId, b.name, b.phone, b.address, b.terms])

export const saveLogo = (businessId: string, logo: string) => rows('update businesses set logo = $2 where id = $1', [businessId, logo])

export const requestPlan = (businessId: string, plan: Plan | null) => rows('update businesses set requested_plan = $2 where id = $1', [businessId, plan])

export const listMenu = (businessId: string) =>
  rows<MenuItem>('select id, name, rate, per_plate from menu_items where business_id = $1 order by per_plate desc, name', [businessId])

/** One row per name: saving a name that exists changes its rate. */
export const saveMenuItem = (businessId: string, name: string, rate: number, perPlate: boolean) =>
  rows(`insert into menu_items (business_id, name, rate, per_plate) values ($1, $2, $3, $4)
    on conflict (business_id, name) do update set rate = excluded.rate, per_plate = excluded.per_plate`, [businessId, name, rate, perPlate])

export const deleteMenuItem = async (businessId: string, id: string) =>
  isUuid(id) ? rows('delete from menu_items where business_id = $1 and id = $2', [businessId, id]) : []
