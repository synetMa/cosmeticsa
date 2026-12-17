import type { NumberField } from 'payload'

type Options = {
  admin?: NumberField['admin']
  label: NumberField['label']
  name: string
} & Pick<NumberField, 'access' | 'index' | 'validate'>

/** Amount in centimes, typed in dirhams in the admin. */
export const priceField = ({ admin, ...field }: Options): NumberField =>
  ({
    ...field,
    type: 'number',
    admin: {
      ...admin,
      components: {
        Cell: '@/components/admin/PriceCell#PriceCell',
        Field: '@/components/admin/PriceField#PriceField',
      },
    },
    min: 0,
  }) as NumberField
