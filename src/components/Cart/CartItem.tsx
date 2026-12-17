'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Minus, Plus } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { ItemPhoto } from '@/components/ItemPhoto'
import { t } from '@/i18n'
import { formatPrice } from '@/lib/price'

import type { CartLine } from './useCartLines'

const getProblem = ({ quantity, stock }: CartLine) => {
  if (stock === null) return t.cart.unavailable
  if (stock === 0) return t.cart.soldOut
  return quantity > stock ? t.cart.left(stock) : null
}

const stepClass =
  'flex size-11 cursor-pointer items-center justify-center rounded-full disabled:cursor-default disabled:text-primary/30'

export const CartItem: React.FC<{ line: CartLine }> = ({ line }) => {
  const { decrementItem, incrementItem, isLoading, removeItem } = useCart()
  const { id, href, image, price, quantity, size, stock, title } = line
  const problem = getProblem(line)

  return (
    <li className="flex gap-4 border-b py-5">
      <ItemPhoto image={image} />
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title ? (
              <h3 className="text-lg leading-tight text-primary">
                {href ? (
                  <Link className="underline-offset-4 hover:underline" href={href}>
                    {title}
                  </Link>
                ) : (
                  title
                )}
              </h3>
            ) : null}
            {size ? <p className="mt-1 text-sm text-muted-foreground">{size}</p> : null}
          </div>
          {stock !== null ? (
            <p className="shrink-0 text-end font-medium">
              {formatPrice(price * quantity)}
              {quantity > 1 ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  {t.cart.unitPrice(formatPrice(price))}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>

        {problem ? (
          <p className="mt-2 text-sm font-medium text-destructive" role="status">
            {problem}
          </p>
        ) : null}

        <div className="mt-auto flex items-center justify-between pt-3">
          {stock ? (
            <div
              aria-label={t.product.quantity}
              className="flex h-11 items-center rounded-full border border-primary/60 text-primary"
              role="group"
            >
              <button
                aria-label={t.cart.decrease}
                className={stepClass}
                disabled={isLoading || quantity <= 1}
                onClick={() => decrementItem(id)}
                type="button"
              >
                <Minus className="size-4" strokeWidth={1.5} />
              </button>
              <output aria-live="polite" className="min-w-6 text-center text-sm font-medium">
                {quantity}
              </output>
              <button
                aria-label={t.cart.increase}
                className={stepClass}
                disabled={isLoading || quantity >= stock}
                onClick={() => incrementItem(id)}
                type="button"
              >
                <Plus className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          ) : (
            <span />
          )}
          <button
            aria-label={t.cart.removeItem(title)}
            className="min-h-11 cursor-pointer text-sm text-muted-foreground underline underline-offset-4 hover:text-primary"
            disabled={isLoading}
            onClick={() => removeItem(id)}
            type="button"
          >
            {t.cart.remove}
          </button>
        </div>
      </div>
    </li>
  )
}
