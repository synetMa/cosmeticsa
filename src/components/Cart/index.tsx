'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import React, { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { t } from '@/i18n'
import { formatPrice } from '@/lib/price'

import { CartItem } from './CartItem'
import { OpenCartButton } from './OpenCart'
import { useCartLines } from './useCartLines'

/** Cart that slides in from the header. */
export const Cart: React.FC = () => {
  const { canOrder, count, lines, subtotal } = useCartLines()
  const pathname = usePathname()
  // Remembers where it was opened, so it closes by itself on another page.
  const [openedOn, setOpenedOn] = useState<null | string>(null)

  return (
    <Sheet
      onOpenChange={(isOpen) => setOpenedOn(isOpen ? pathname : null)}
      open={openedOn === pathname}
    >
      <SheetTrigger asChild>
        <OpenCartButton quantity={count} />
      </SheetTrigger>

      <SheetContent className="gap-0 sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t.cart.title}</SheetTitle>
          <SheetDescription className="sr-only">{t.cart.description}</SheetDescription>
        </SheetHeader>

        {lines.length ? (
          <>
            <ul className="min-h-0 flex-1 overflow-y-auto border-t px-4">
              {lines.map((line) => (
                <CartItem key={line.id} line={line} />
              ))}
            </ul>
            <div className="flex flex-col gap-3 px-4 pt-5 pb-6">
              <p className="flex justify-between text-lg font-medium">
                <span>{t.cart.subtotal}</span>
                {formatPrice(subtotal)}
              </p>
              {canOrder ? (
                <Button asChild size="lg">
                  <Link href="/checkout">{t.cart.checkout}</Link>
                </Button>
              ) : null}
              <Button asChild size="lg" variant="outline">
                <Link href="/cart">{t.cart.view}</Link>
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-start gap-6 px-4 pt-4">
            <p className="text-muted-foreground">{t.cart.empty}</p>
            <Button asChild>
              <Link href="/shop">{t.cart.discover}</Link>
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
