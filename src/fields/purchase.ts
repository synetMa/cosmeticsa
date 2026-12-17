import type { Field, NumberFieldValidation } from 'payload'

import { priceField } from '@/fields/price'
import { label } from '@/lib/label'

type Condition = (data: Record<string, unknown>) => boolean

const emptyToNull = ({ value }: { value?: unknown }) =>
  typeof value === 'string' ? value.trim() || null : value

/**
 * Price, old price, SKU and stock. Used by products without sizes and by each size.
 * `isSold` says whether these fields apply to the document being edited.
 */
export const purchaseFields = (isSold: Condition = () => true): Field[] => {
  const admin = { condition: (data: Record<string, unknown>) => isSold(data) }

  const validatePrice: NumberFieldValidation = (value, { data }) => {
    if (!isSold(data as Record<string, unknown>)) return true
    if (!Number.isInteger(value) || (value as number) <= 0) {
      return 'Indiquez un prix supérieur à 0. / Enter a price above 0.'
    }
    return true
  }

  const validateCompareAt: NumberFieldValidation = (value, { data, siblingData }) => {
    if (value === null || value === undefined) return true
    if (!isSold(data as Record<string, unknown>)) return true

    const price = (siblingData as { priceInMAD?: number })?.priceInMAD
    if (!Number.isInteger(value) || (typeof price === 'number' && (value as number) <= price)) {
      return "L'ancien prix doit dépasser le prix actuel. / The old price must be above the current price."
    }
    return true
  }

  return [
    {
      type: 'row',
      fields: [
        priceField({
          name: 'priceInMAD',
          admin: { ...admin, width: '50%' },
          label: label('Prix', 'Price'),
          validate: validatePrice,
        }),
        priceField({
          name: 'compareAtPriceInMAD',
          admin: {
            ...admin,
            description: label(
              'Ancien prix barré. Laissez vide sans promotion.',
              'Old price, shown crossed out. Leave empty when not on sale.',
            ),
            width: '50%',
          },
          label: label('Ancien prix', 'Compare-at price'),
          validate: validateCompareAt,
        }),
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'sku',
          type: 'text',
          admin: { ...admin, width: '50%' },
          hooks: { beforeValidate: [emptyToNull] },
          index: true,
          label: label('Référence (SKU)', 'SKU'),
          unique: true,
        },
        {
          name: 'inventory',
          type: 'number',
          admin: { ...admin, width: '50%' },
          defaultValue: 0,
          label: label('Stock', 'Stock'),
          min: 0,
        },
      ],
    },
  ]
}
