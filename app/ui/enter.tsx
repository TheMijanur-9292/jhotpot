import Link from 'next/link'
import type { ReactNode } from 'react'
import { getI18n } from '../../lib/session.ts'
import { LanguageSelect } from './language-select.tsx'
import { Leaf } from './leaf.tsx'

export async function Enter({ children }: { children: ReactNode }) {
  const i = await getI18n()
  return (
    <div className="enter">
      <div><div className="row between"><Link className="brand" href="/">{i.t('ঝটপট', 'Jhotpot', 'झटपट')}</Link><LanguageSelect /></div>
        <Leaf label={i.t('কলাপাতায় সাজানো খাবার', 'Food served on a banana leaf', 'केले के पत्ते पर परोसा खाना')} /><p>{i.t('কোটেশন, কাস্টমার আর কর্মচারী, এক জায়গায়।', 'Quotations, customers and employees in one place.', 'कोटेशन, ग्राहक और कर्मचारी एक ही जगह।')}</p></div>
      <main>{children}</main>
    </div>
  )
}
