import type { I18n } from '../../lib/i18n.ts'
import { setLanguageAction } from '../account-actions.ts'

export const LanguageButton = ({ i }: { i: I18n }) => (
  <form action={setLanguageAction.bind(null, i.lang === 'bn' ? 'en' : 'bn')}><button className="button" lang={i.lang === 'bn' ? 'en' : 'bn'}>{i.t('English', 'বাংলা')}</button></form>
)
