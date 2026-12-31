const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h14V10', quotations: 'M6 3h9l4 4v14H6zM9 12h7M9 16h7', events: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  customers: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-5 4-7 8-7s8 2 8 7', employees: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 4a3.5 3.5 0 010 7M18 14c2.500 1 4 3 4 6',
  menu: 'M5 3v18M5 3c4 2 4 8 0 10M13 3v6a3 3 0 006 0V3M16 3v18', money: 'M4 20V10M10 20V4M16 20v-7M22 20H2', plan: 'M12 3l3 6 6 1-4.500 4 1 7L12 18l-5.500 3 1-7L3 10l6-1z',
  business: 'M4 21V8l8-5 8 5v13M9 21v-7h6v7', team: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4', more: 'M4 6h16M4 12h16M4 18h16', plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18', mic: 'M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM5 11a7 7 0 0014 0M12 18v3', back: 'M15 5l-7 7 7 7',
}
export type IconName = keyof typeof PATHS
export const Icon = ({ name }: { name: IconName }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
