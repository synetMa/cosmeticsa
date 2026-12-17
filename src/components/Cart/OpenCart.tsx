import { ShoppingCart } from 'lucide-react'
import React from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

export function OpenCartButton({
  quantity,
  ...rest
}: { quantity?: number } & React.ComponentProps<'button'>) {
  return (
    <Button size="icon" type="button" variant="icon" {...rest}>
      <ShoppingCart />
      <span className="sr-only">{t.cart.open}</span>
      {quantity ? (
        <span className="absolute end-0.5 top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-highlight px-1 text-[0.6875rem] font-medium text-primary">
          {quantity}
        </span>
      ) : null}
    </Button>
  )
}
