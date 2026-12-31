import { rows } from '../db.ts'
import { today } from '../i18n.ts'

export const homeFigures = async (businessId: string) =>
  (await rows<{ next30: number; owed: number; wages: number; open: number; quotations: number; customers: number; menu: number }>(`select
    (select coalesce(sum(m.total), 0) from quotations q join quotation_money m on m.quotation_id = q.id where q.business_id = $1 and q.status = 'confirmed' and q.event_date between $2::date and $2::date + 30) as next30,
    (select coalesce(sum(greatest(m.due, 0)), 0) from quotations q join quotation_money m on m.quotation_id = q.id where q.business_id = $1 and q.status = 'confirmed') as owed,
    (select coalesce(sum(greatest(due, 0)), 0) from employee_money where business_id = $1) as wages,
    (select count(*)::int from quotations where business_id = $1 and status in ('draft', 'sent')) as open,
    (select count(*)::int from quotations where business_id = $1) as quotations,
    (select count(*)::int from customers where business_id = $1) as customers,
    (select count(*)::int from menu_items where business_id = $1) as menu`, [businessId, today()]))[0]
