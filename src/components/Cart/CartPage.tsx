'use client'

import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { type DeliverySettings, getDeliveryFee } from '@/lib/delivery'
import { formatPrice } from '@/lib/price'

import { CartItem } from './CartItem'
import { CartSkeleton, EmptyCart } from './EmptyCart'
import { Totals } from './Totals'
import { useCartLines } from './useCartLines'

export const CartPage: React.FC<{ delivery: DeliverySettings }> = ({ delivery }) => {
  const { canOrder, isReady, lines, subtotal } = useCartLines()
  if (!isReady) return <CartSkeleton />
  if (!lines.length) return <EmptyCart />

  const deliveryFee = getDeliveryFee(delivery, subtotal)
  const remaining = (delivery.freeFrom ?? 0) - subtotal

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
      <ul className="border-t">
        {lines.map((line) => (
          <CartItem key={line.id} line={line} />
        ))}
      </ul>

      <section aria-labelledby="cart-summary" className="mt-10 bg-surface p-6 lg:mt-0 lg:p-8">
        <h2 className="mb-6 text-2xl" id="cart-summary">
          {t.cart.summary}
        </h2>
        <Totals deliveryFee={deliveryFee} subtotal={subtotal} total={subtotal + deliveryFee} />
        {delivery.freeFrom && delivery.fee ? (
          <p className="mt-5 rounded-full bg-highlight px-4 py-2 text-center text-sm text-primary">
            {remaining > 0 ? t.cart.freeRemaining(formatPrice(remaining)) : t.cart.freeReached}
          </p>
        ) : null}
        {canOrder ? (
          <Button asChild className="mt-6 w-full" size="lg">
            <Link href="/checkout">{t.cart.checkout}</Link>
          </Button>
        ) : (
          <p className="mt-6 text-sm font-medium text-destructive" role="status">
            {t.cart.fix}
          </p>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">{t.checkout.cash}</p>
      </section>
    </div>
  )
}
