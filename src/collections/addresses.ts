import type { Field } from 'payload'

import { label } from '@/lib/label'
import { normalizePhone } from '@/lib/phone'

export const addressLine: Field = {
  name: 'addressLine1',
  type: 'textarea',
  label: label('Adresse', 'Address'),
  maxLength: 300,
  required: true,
}

/** A saved address asks for the same things as an order. */
export const addressFields = (): Field[] => [
  { name: 'name', type: 'text', label: label('Nom', 'Name'), maxLength: 100, required: true },
  {
    name: 'phone',
    type: 'text',
    hooks: { beforeValidate: [({ value }) => normalizePhone(value) ?? value] },
    label: label('Téléphone', 'Phone'),
    required: true,
    validate: (value: unknown) =>
      Boolean(normalizePhone(value)) || 'Numéro marocain, par exemple 0612345678.',
  },
  addressLine,
]
