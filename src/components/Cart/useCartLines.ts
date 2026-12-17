'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'

import type { Cart } from '@/payload-types'

import { getDocumentPath } from '@/lib/paths'
import { getItemImage, getSizeKey, type ItemImage } from '@/lib/product/itemImage'
import { useAuth } from '@/providers/Auth'

export type CartLine = {
  href: null | string
  id: string
  image: ItemImage | null
  price: number
  quantity: number
  size: string
  /** 0 when sold out, null when the product is no longer sold. */
  stock: null | number
  title: string
}

const toLine = (item: NonNullable<Cart['items']>[number]): CartLine => {
  const product = item.product && typeof item.product === 'object' ? item.product : null
  const variant = item.variant && typeof item.variant === 'object' ? item.variant : null
  const offer = item.variant || product?.enableVariants ? variant : product
  const isSold = Boolean(product && typeof offer?.priceInMAD === 'number')
  const size = getSizeKey(variant)

  return {
    id: item.id ?? '',
    href: product
      ? `${getDocumentPath('products', product.slug)}${size ? `?format=${encodeURIComponent(size)}` : ''}`
      : null,
    image: product ? getItemImage(product, variant) : null,
    price: offer?.priceInMAD ?? 0,
    quantity: item.quantity,
    size: (variant?.options ?? [])
      .flatMap((option) => (typeof option === 'object' ? option.label : []))
      .join(', '),
    stock: isSold ? Math.max(0, offer?.inventory ?? 0) : null,
    title: product?.title ?? '',
  }
}

const noUpdates = () => () => {}
const readStoredCart = () => Boolean(localStorage.getItem('cart'))

/** The cart with today's prices and stock. The server checks everything again on ordering. */
export const useCartLines = () => {
  const { cart } = useCart()
  const { user } = useAuth()
  const [isLate, setIsLate] = useState(false)
  const hasStoredCart = useSyncExternalStore(noUpdates, readStoredCart, () => true)

  // The cart loads in the browser. Wait for it before saying it is empty.
  useEffect(() => {
    const timer = setTimeout(() => setIsLate(true), 4000)
    return () => clearTimeout(timer)
  }, [])

  return useMemo(() => {
    const lines = ((cart as Cart | undefined)?.items ?? []).map(toLine)
    return {
      canOrder:
        lines.length > 0 &&
        lines.every(({ quantity, stock }) => stock !== null && quantity <= stock),
      cartID: cart?.id as number | undefined,
      count: lines.reduce((sum, { quantity }) => sum + quantity, 0),
      isReady: Boolean(cart) || isLate || (!hasStoredCart && user === null),
      lines,
      subtotal: lines.reduce(
        (sum, { price, quantity, stock }) => sum + (stock === null ? 0 : price * quantity),
        0,
      ),
    }
  }, [cart, hasStoredCart, isLate, user])
}
