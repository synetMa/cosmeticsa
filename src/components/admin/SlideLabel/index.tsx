'use client'

import { useRowLabel } from '@payloadcms/ui'
import React from 'react'

/** Shows the title of a slide instead of "Slide 01". */
export const SlideLabel: React.FC = () => {
  const { data, rowNumber } = useRowLabel<{ title?: null | string }>()

  return <span>{data?.title || (rowNumber ?? 0) + 1}</span>
}
