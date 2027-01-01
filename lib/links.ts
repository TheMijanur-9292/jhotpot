import type { Role } from './accounts.ts'
import type { I18n } from './i18n.ts'

export type AppLink = { href: string; icon: 'home' | 'quotations' | 'events' | 'customers' | 'employees' | 'menu' | 'money' | 'team' | 'plan' | 'business'; label: string }

/** The first three are the phone's bottom bar; the rest sit under "More" there. */
export function appLinks(role: Role, { t }: I18n): AppLink[] {
  const all: (AppLink & { roles: Role[] })[] = [
    { href: '/home', icon: 'home', label: t('হোম', 'Home', 'होम'), roles: ['owner', 'manager', 'employee'] },
    { href: '/quotations', icon: 'quotations', label: t('কোটেশন', 'Quotations', 'कोटेशन'), roles: ['owner', 'manager'] },
    { href: '/events', icon: 'events', label: t('অনুষ্ঠান', 'Events', 'कार्यक्रम'), roles: ['owner', 'manager'] },
    { href: '/customers', icon: 'customers', label: t('কাস্টমার', 'Customers', 'ग्राहक'), roles: ['owner', 'manager'] },
    { href: '/employees', icon: 'employees', label: t('কর্মচারী', 'Employees', 'कर्मचारी'), roles: ['owner', 'manager'] },
    { href: '/menu', icon: 'menu', label: t('মেনু ও রেট', 'Menu and rates', 'मेनू और रेट'), roles: ['owner', 'manager'] },
    { href: '/money', icon: 'money', label: t('লাভ ও বাকি', 'Profit and dues', 'मुनाफ़ा और बाक़ी'), roles: ['owner'] },
    { href: '/team', icon: 'team', label: t('টিমের লগইন', 'Team logins', 'टीम के लॉगिन'), roles: ['owner'] },
    { href: '/plan', icon: 'plan', label: t('প্ল্যান', 'Plan', 'प्लान'), roles: ['owner'] },
    { href: '/business', icon: 'business', label: t('আমার ব্যবসা', 'My business', 'मेरा व्यवसाय'), roles: ['owner'] },
  ]
  return all.filter(l => l.roles.includes(role))
}
