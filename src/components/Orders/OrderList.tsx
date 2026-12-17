import Link from 'next/link'
import React from 'react'

import type { Order } from '@/payload-types'

import { t } from '@/i18n'
import { formatPrice } from '@/lib/price'
import { formatDate } from '@/utilities/formatDate'

import { StatusBadge } from './StatusBadge'

export const OrderList: React.FC<{ orders: Order[] }> = ({ orders }) =>
  orders.length ? (
    <ul className="border-t">
      {orders.map(({ id, amount, createdAt, items, status }) => (
        <li
          className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b py-5"
          key={id}
        >
          <div>
            <h3 className="text-lg text-primary">
              <Link
                className="underline-offset-4 after:absolute after:inset-0 hover:underline"
                href={`/orders/${id}`}
              >
                {t.order.number(id)}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatDate(createdAt)},{' '}
              {t.order.count((items ?? []).reduce((sum, { quantity }) => sum + quantity, 0))}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <StatusBadge status={status} />
            <p className="font-medium">{formatPrice(amount ?? 0)}</p>
          </div>
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-muted-foreground">{t.order.empty}</p>
  )
