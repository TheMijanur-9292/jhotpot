// Bengali and Hindi digits are accepted everywhere a number is typed.
export const toAsciiDigits = (s: string) => s.replace(/[০-৯]/g, c => String(c.charCodeAt(0) - 0x09e6)).replace(/[०-९]/g, c => String(c.charCodeAt(0) - 0x0966))

export function text(form: FormData, key: string, max = 120): string {
  const value = form.get(key)
  return typeof value === 'string' ? value.normalize('NFC').trim().slice(0, max) : ''
}

/** Digits only, or null when it cannot be a phone number. Empty is allowed. */
export function phone(raw: string): string | null {
  const digits = toAsciiDigits(raw).replace(/[\s()+-]/g, '')
  return digits === '' || /^\d{7,15}$/.test(digits) ? digits : null
}

/** Rupees with at most two decimals, or null when it is not an amount. */
export function amount(raw: string): number | null {
  const value = toAsciiDigits(raw).replace(/[,₹\s]/g, '')
  return /^\d{1,8}(\.\d{1,2})?$/.test(value) ? Number(value) : null
}

/** A whole number from 1 to max, or null. */
export function whole(raw: string, max = 100_000): number | null {
  const value = amount(raw)
  return value !== null && Number.isInteger(value) && value >= 1 && value <= max ? value : null
}

export const oneOf = <K extends string>(labels: Record<K, unknown>, value: string): K | null =>
  Object.hasOwn(labels, value) ? value as K : null
