export type Item = { name: string; quantity: number; rate: number; per_plate: boolean }

/** Same rule as the quotation_money view: whole rupees, and never below zero. */
export function totals(items: Pick<Item, 'quantity' | 'rate'>[], discount: number, isPercent: boolean) {
  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.rate, 0)
  const total = Math.round(subtotal - Math.min(subtotal, isPercent ? subtotal * discount / 100 : discount))
  return { subtotal, discount: subtotal - total, total }
}
