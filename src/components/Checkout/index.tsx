'use client'

import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import React, { useState, useTransition } from 'react'

import { CartSkeleton, EmptyCart } from '@/components/Cart/EmptyCart'
import { Totals } from '@/components/Cart/Totals'
import { useCartLines } from '@/components/Cart/useCartLines'
import { Field } from '@/components/forms/Field'
import { ItemPhoto } from '@/components/ItemPhoto'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { type DeliverySettings, getDeliveryFee } from '@/lib/delivery'
import {
  checkCustomerDetails,
  type CustomerDetails,
  type CustomerField,
} from '@/lib/orders/customerDetails'
import { formatPrice } from '@/lib/price'
import { cn } from '@/utilities/cn'

import { placeOrderAction } from './actions'

export type SavedAddress = { id: number } & Pick<CustomerDetails, 'address' | 'name' | 'phone'>

type Props = {
  addresses: SavedAddress[]
  delivery: DeliverySettings
  initial: CustomerDetails
}

type Problem = 'changed' | 'error' | 'tooMany' | 'unavailable'

export const Checkout: React.FC<Props> = ({ addresses, delivery, initial }) => {
  const { clearSession } = useEcommerce()
  const { canOrder, cartID, isReady, lines, subtotal } = useCartLines()
  const [details, setDetails] = useState(initial)
  const [invalid, setInvalid] = useState<CustomerField[]>([])
  const [problem, setProblem] = useState<null | Problem>(null)
  const [isDone, setIsDone] = useState(false)
  const [isPending, startTransition] = useTransition()

  if (!isReady || isDone) return <CartSkeleton />
  if (!lines.length || !cartID) return <EmptyCart />

  const deliveryFee = getDeliveryFee(delivery, subtotal)
  const total = subtotal + deliveryFee
  const shownProblem = problem ?? (canOrder ? null : 'unavailable')

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const check = checkCustomerDetails(details)
    const showInvalid = (fields: CustomerField[]) => {
      setInvalid(fields)
      const first = (['phone', 'name', 'address', 'email'] as const).find((field) =>
        fields.includes(field),
      )
      if (first) (form.elements.namedItem(first) as HTMLElement | null)?.focus()
    }
    showInvalid(check.invalid)
    setProblem(null)
    if (check.invalid.length) return

    startTransition(async () => {
      const result = await placeOrderAction({
        cartID,
        details: check.details,
        expectedTotal: total,
        secret: localStorage.getItem('cart_secret'),
      }).catch(() => ({ status: 'error' }) as const)

      if (result.status === 'ok') {
        setIsDone(true)
        clearSession()
        window.location.assign(`${result.href}${result.href.includes('?') ? '&' : '?'}merci=1`)
      } else if (result.status === 'invalid') {
        showInvalid(result.invalid)
      } else {
        setProblem(result.status === 'empty' ? 'unavailable' : result.status)
      }
    })
  }

  const field = (name: CustomerField) => ({
    error: invalid.includes(name) ? t.account.invalid[name] : null,
    name,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setDetails((current) => ({ ...current, [name]: event.target.value }))
      setInvalid((current) => current.filter((item) => item !== name))
    },
    value: details[name],
  })

  return (
    <form
      className="lg:grid lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start lg:gap-20"
      noValidate
      onSubmit={submit}
    >
      <section aria-labelledby="checkout-details">
        <h2 className="mb-6 text-2xl" id="checkout-details">
          {t.checkout.details}
        </h2>

        {addresses.length ? (
          <fieldset className="mb-8">
            <legend className="mb-3 text-sm font-medium">{t.checkout.saved}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {addresses.map(({ id, name, address, phone }) => {
                const isChosen =
                  details.address === address && details.name === name && details.phone === phone
                return (
                  <label className="cursor-pointer" key={id}>
                    <input
                      checked={isChosen}
                      className="peer sr-only"
                      name="saved-address"
                      onChange={() => {
                        setDetails((current) => ({ ...current, name, address, phone }))
                        setInvalid([])
                      }}
                      type="radio"
                    />
                    <span
                      className={cn(
                        'block h-full rounded-3xl border px-5 py-4 text-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring',
                        isChosen ? 'border-[#8fa650] bg-highlight' : 'border-border bg-surface',
                      )}
                    >
                      <span className="font-medium">{name}</span>
                      <span className="mt-1 block whitespace-pre-line">{address}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        ) : null}

        <div className="flex flex-col gap-6">
          <Field
            {...field('phone')}
            autoComplete="tel"
            help={t.checkout.phoneHelp}
            inputMode="tel"
            label={t.account.phone}
            maxLength={25}
            required
            type="tel"
          />
          <Field
            {...field('name')}
            autoComplete="name"
            label={t.account.name}
            maxLength={100}
            required
          />
          <Field
            {...field('address')}
            autoComplete="street-address"
            help={t.account.addressHelp}
            label={t.account.address}
            maxLength={300}
            multiline
            required
          />
          <Field
            {...field('email')}
            autoComplete="email"
            label={t.account.emailOptional}
            maxLength={254}
            type="email"
          />
        </div>
      </section>

      <section aria-labelledby="checkout-summary" className="mt-12 bg-surface p-6 lg:mt-0 lg:p-8">
        <h2 className="mb-4 text-2xl" id="checkout-summary">
          {t.cart.summary}
        </h2>
        <ul className="mb-6 border-b">
          {lines.map(({ id, image, price, quantity, size, stock, title }) => (
            <li className="flex gap-4 py-3" key={id}>
              <ItemPhoto className="w-14 bg-background" image={image} />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{title || t.cart.unavailable}</p>
                <p className="text-sm text-muted-foreground">
                  {[size, t.order.quantity(quantity)].filter(Boolean).join(', ')}
                </p>
              </div>
              {stock !== null ? <p>{formatPrice(price * quantity)}</p> : null}
            </li>
          ))}
        </ul>
        <Totals deliveryFee={deliveryFee} subtotal={subtotal} total={total} />

        <div className="mt-6" role="alert">
          {shownProblem ? (
            <p className="text-sm font-medium text-destructive">{t.checkout[shownProblem]}</p>
          ) : null}
        </div>
        {shownProblem === 'changed' || shownProblem === 'unavailable' ? (
          <Button asChild className="mt-4 w-full" size="lg">
            {/* A full page load, so the cart shows the new prices and stock. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/cart">{t.cart.view}</a>
          </Button>
        ) : (
          <Button className="mt-4 w-full" disabled={isPending} size="lg" type="submit">
            {isPending ? t.checkout.confirming : t.checkout.confirm}
          </Button>
        )}
        <p className="mt-4 text-center text-sm text-muted-foreground">{t.checkout.cash}</p>
      </section>
    </form>
  )
}
