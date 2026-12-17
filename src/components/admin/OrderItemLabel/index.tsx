'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

type Item = { quantity?: null | number; size?: null | string; title?: null | string }

/** "2 × Crème de jour, 50 ml" instead of "Item 01". */
export const OrderItemLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<Item>()
  const name = [data?.title, data?.size].filter(Boolean).join(', ')

  return <span>{name ? `${data.quantity ?? 1} × ${name}` : `${(rowNumber ?? 0) + 1}`}</span>
}
