import Link from 'next/link'
import type { ReactNode } from 'react'
import { getI18n } from '../../lib/session.ts'
import { LanguageButton } from './language-button.tsx'
import { Leaf } from './leaf.tsx'

export async function Enter({ children }: { children: ReactNode }) {
  const i = await getI18n()
  return (
    <div className="enter">
      <div><div className="row between"><Link className="brand" href="/">{i.t('ঝটপট', 'Jhotpot')}</Link><LanguageButton i={i} /></div>
        <Leaf label={i.t('কলাপাতায় সাজানো খাবার', 'Food served on a banana leaf')} /><p>{i.t('কোটেশন, কাস্টমার আর কর্মচারী, এক জায়গায়।', 'Quotations, customers and employees in one place.')}</p></div>
      <main>{children}</main>
    </div>
  )
}
