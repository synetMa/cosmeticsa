'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Minus, Plus } from 'lucide-react'
import React, { useId, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { FavoriteButton } from '@/components/Wishlist/FavoriteButton'
import { t } from '@/i18n'
import { formatPrice } from '@/lib/price'
import { type OptionGroup, pickOffer } from '@/lib/product/offers'
import { relationId } from '@/lib/relationId'
import { cn } from '@/utilities/cn'

import { useOffer } from './OfferProvider'

const LOW_STOCK = 5

type Props = {
  /** Short description, between the price and the sizes. */
  children?: React.ReactNode
  deliveryNote?: null | string
  groups: OptionGroup[]
  productID: number
}

export const BuyBox: React.FC<Props> = ({ children, deliveryNote, groups, productID }) => {
  const { offer, offers, selectOption } = useOffer()
  const { addItem, cart } = useCart()
  const name = useId()
  const [wanted, setWanted] = useState(1)
  const [isAdding, setIsAdding] = useState(false)

  const inCart =
    cart?.items?.find(
      ({ product, variant }) =>
        relationId(product) === productID &&
        (relationId(variant) ?? null) === (offer?.variantID ?? null),
    )?.quantity ?? 0
  const stock = offer?.stock ?? 0
  const available = Math.max(0, stock - inCart)
  const quantity = Math.max(1, Math.min(wanted, available))

  const add = async () => {
    setIsAdding(true)
    try {
      await addItem({ product: productID, variant: offer?.variantID ?? undefined }, quantity)
      toast.success(t.cart.added)
      setWanted(1)
    } catch {
      toast.error(t.cart.addError)
    } finally {
      setIsAdding(false)
    }
  }

  const stockNote = !stock
    ? null
    : !available
      ? t.product.cartFull
      : stock <= LOW_STOCK
        ? t.product.lowStock(stock)
        : null
  const stepClass =
    'flex size-11 cursor-pointer items-center justify-center rounded-full disabled:cursor-default disabled:text-primary/30'

  return (
    <div>
      {offer ? (
        <p className="mt-4 flex flex-wrap items-center gap-2 lg:mt-5">
          <span className="text-lg font-medium lg:text-xl">
            <span className="sr-only">{t.product.price} : </span>
            {formatPrice(offer.price)}
          </span>
          {offer.compareAt ? (
            <>
              <s className="text-muted-foreground">
                <span className="sr-only">{t.product.oldPrice} : </span>
                {formatPrice(offer.compareAt)}
              </s>
              <span className="rounded-full bg-highlight px-2.5 py-0.5 text-sm font-medium text-primary">
                <span className="sr-only">{t.product.discount} : </span>
                {offer.discountPercent} %
              </span>
            </>
          ) : null}
        </p>
      ) : null}

      {children}

      {groups.map((group) => (
        <fieldset className="mt-6" key={group.id}>
          <legend className="mb-3 text-sm font-medium">{group.label} :</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
            {group.options.map((option) => {
              const isSoldOut = !pickOffer(offers, offer, option.id)?.stock
              return (
                <label className="relative cursor-pointer" key={option.id}>
                  <input
                    checked={offer?.optionIDs.includes(option.id) ?? false}
                    className="peer sr-only"
                    name={`${name}-${group.id}`}
                    onChange={() => selectOption(option.id)}
                    type="radio"
                  />
                  <span
                    className={cn(
                      'flex h-11 items-center justify-center rounded-full border border-transparent bg-surface px-4 font-medium text-primary transition-colors hover:bg-highlight/50 peer-checked:border-[#8fa650] peer-checked:bg-highlight peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                      isSoldOut && 'font-normal text-muted-foreground line-through',
                    )}
                  >
                    {option.label}
                    {isSoldOut ? <span className="sr-only">, {t.product.outOfStock}</span> : null}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-6 flex items-center gap-2">
        {available ? (
          <div
            aria-label={t.product.quantity}
            className="flex h-12 shrink-0 items-center rounded-full border border-primary/60 px-0.5 text-primary"
            role="group"
          >
            <button
              aria-label={t.cart.decrease}
              className={stepClass}
              disabled={quantity <= 1}
              onClick={() => setWanted(quantity - 1)}
              type="button"
            >
              <Minus className="size-4.5" strokeWidth={1.5} />
            </button>
            <output aria-live="polite" className="min-w-7 text-center font-medium">
              {quantity}
            </output>
            <button
              aria-label={t.cart.increase}
              className={stepClass}
              disabled={quantity >= available}
              onClick={() => setWanted(quantity + 1)}
              type="button"
            >
              <Plus className="size-4.5" strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
        <Button
          className="min-w-0 flex-1 px-4"
          disabled={!available || isAdding}
          onClick={add}
          size="lg"
          type="button"
        >
          {stock ? t.cart.add : t.product.outOfStock}
        </Button>
        <FavoriteButton productID={productID} />
      </div>

      <p className="mt-3 text-center text-sm font-medium empty:hidden" role="status">
        {stockNote}
      </p>
      {deliveryNote ? (
        <p className="mt-4 text-center text-sm text-muted-foreground">{deliveryNote}</p>
      ) : null}
    </div>
  )
}
