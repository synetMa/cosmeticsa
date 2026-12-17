import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

export const EmptyCart: React.FC = () => (
  <div className="flex flex-col items-start gap-6">
    <p className="text-lg text-muted-foreground">{t.cart.empty}</p>
    <Button asChild size="lg">
      <Link href="/shop">{t.cart.discover}</Link>
    </Button>
  </div>
)

export const CartSkeleton: React.FC = () => (
  <div aria-busy aria-label={t.common.loading} className="flex flex-col gap-5" role="status">
    {[0, 1].map((item) => (
      <div className="flex animate-pulse gap-4 border-b pb-5" key={item}>
        <div className="aspect-5/6 w-20 bg-surface" />
        <div className="flex-1">
          <div className="h-5 w-2/3 bg-surface" />
          <div className="mt-3 h-4 w-1/4 bg-surface" />
        </div>
      </div>
    ))}
  </div>
)
