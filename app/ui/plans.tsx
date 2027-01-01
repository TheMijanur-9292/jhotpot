import type { ReactNode } from 'react'
import type { I18n } from '../../lib/i18n.ts'
import { planDetails, PRICES, type Plan } from '../../lib/plans.ts'

export function Plans({ i, current, action }: { i: I18n; current?: Plan; action: (plan: Plan) => ReactNode }) {
  const details = planDetails(i)
  return <div className="plans">{(Object.keys(details) as Plan[]).map(plan => (
    <section key={plan} className={plan === (current ?? 'business') ? 'plan strong' : 'plan'}><h3>{details[plan].name}</h3><p className="price"><b>{i.money(PRICES[plan])}</b> {i.t('মাসে', 'a month', 'प्रति माह')}</p><ul>{details[plan].points.map(p => <li key={p}>{p}</li>)}</ul>{action(plan)}</section>
  ))}</div>
}
