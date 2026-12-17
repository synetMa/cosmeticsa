import React from 'react'

import { t } from '@/i18n'

/** Grey shapes in the place of the products while the server answers. */
export const ListingSkeleton: React.FC = () => (
  <div className="container pt-6 pb-16 lg:pt-8 lg:pb-28">
    <p className="sr-only" role="status">
      {t.common.loading}
    </p>
    <div aria-hidden className="motion-safe:animate-pulse">
      <div className="flex h-11 items-center justify-between">
        <div className="h-5 w-24 bg-surface" />
        <div className="h-11 w-44 rounded-full bg-surface" />
      </div>
      <div className="mt-6 mb-10 h-10 w-64 max-w-full bg-surface lg:mt-9 lg:h-12" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index}>
            <div className="aspect-[5/6] bg-surface" />
            <div className="mt-4 h-4 w-1/3 bg-surface" />
            <div className="mt-2 h-5 w-3/4 bg-surface" />
          </div>
        ))}
      </div>
    </div>
  </div>
)
