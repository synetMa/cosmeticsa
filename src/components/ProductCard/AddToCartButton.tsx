'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import React, { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

type Props = { className?: string; inventory: number; productID: number; title: string }

/** Adds a product that has no sizes. Stops at the stock available. */
export const AddToCartButton: React.FC<Props> = ({ className, inventory, productID, title }) => {
  const { addItem, cart } = useCart()
  const [isAdding, setIsAdding] = useState(false)

  const inCart =
    cart?.items?.find(({ product }) =>
      product && typeof product === 'object' ? product.id === productID : product === productID,
    )?.quantity ?? 0

  const add = async () => {
    setIsAdding(true)
    try {
      await addItem({ product: productID })
      toast.success(t.cart.added)
    } catch {
      toast.error(t.cart.addError)
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Button
      className={className}
      disabled={isAdding || inCart >= inventory}
      onClick={add}
      type="button"
    >
      {t.cart.add}
      <span className="sr-only"> : {title}</span>
    </Button>
  )
}
