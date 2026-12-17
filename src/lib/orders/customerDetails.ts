import { normalizePhone } from '@/lib/phone'

export type CustomerDetails = { address: string; email: string; name: string; phone: string }
export type CustomerField = keyof CustomerDetails

const emailPattern = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/
const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

/** Checks what the customer typed. Used by the form and again by the server. */
export const checkCustomerDetails = (
  input: unknown,
): { details: CustomerDetails; invalid: CustomerField[] } => {
  const raw = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const phone = normalizePhone(raw.phone)
  const details = {
    name: text(raw.name).replace(/\s+/g, ' '),
    address: text(raw.address),
    email: text(raw.email).toLowerCase(),
    phone: phone ?? text(raw.phone),
  }
  const invalid: CustomerField[] = []
  if (!phone) invalid.push('phone')
  if (details.name.length < 2 || details.name.length > 100) invalid.push('name')
  if (details.address.length < 5 || details.address.length > 300) invalid.push('address')
  if (details.email && (details.email.length > 254 || !emailPattern.test(details.email))) {
    invalid.push('email')
  }

  return { details, invalid }
}
