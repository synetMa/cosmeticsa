import React from 'react'

import { t } from '@/i18n'
import { formatPrice } from '@/lib/price'

type Props = { deliveryFee: number; subtotal: number; total: number }

export const Totals: React.FC<Props> = ({ deliveryFee, subtotal, total }) => (
  <dl className="flex flex-col gap-3">
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{t.cart.subtotal}</dt>
      <dd>{formatPrice(subtotal)}</dd>
    </div>
    <div className="flex justify-between">
      <dt className="text-muted-foreground">{t.order.delivery}</dt>
      <dd>{deliveryFee ? formatPrice(deliveryFee) : t.cart.free}</dd>
    </div>
    <div className="flex justify-between border-t pt-4 text-xl font-medium">
      <dt>{t.cart.total}</dt>
      <dd>{formatPrice(total)}</dd>
    </div>
  </dl>
)
