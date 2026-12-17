import React from 'react'

import type { OrderStatus } from '@/payload-types'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => (
  <span
    className={cn(
      'inline-block rounded-full px-3 py-0.5 text-sm text-primary',
      status === 'cancelled' || status === 'refunded' ? 'bg-border' : 'bg-highlight',
    )}
  >
    {t.order.statuses[status ?? 'processing']}
  </span>
)
