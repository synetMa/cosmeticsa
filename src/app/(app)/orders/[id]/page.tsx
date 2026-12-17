import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { Totals } from '@/components/Cart/Totals'
import { ItemPhoto } from '@/components/ItemPhoto'
import { StatusBadge } from '@/components/Orders/StatusBadge'
import { t } from '@/i18n'
import { findOrder } from '@/lib/orders/findOrders'
import { privatePage } from '@/lib/pageMetadata'
import { getDocumentPath } from '@/lib/paths'
import { formatPhone } from '@/lib/phone'
import { formatPrice } from '@/lib/price'
import { getItemImage } from '@/lib/product/itemImage'
import { getSession } from '@/lib/session'
import { formatDate } from '@/utilities/formatDate'

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export const generateMetadata = privatePage(t.account.orders)

export default async function OrderPage({ params, searchParams }: Props) {
  const [{ id }, { merci, token }, { payload, user }] = await Promise.all([
    params,
    searchParams,
    getSession(),
  ])
  const order = await findOrder(payload, {
    id,
    token: typeof token === 'string' ? token : undefined,
    user,
  })
  if (!order) notFound()

  const isNew = merci === '1'

  return (
    <div className="container py-10 lg:py-16">
      {user ? (
        <Link
          className="mb-6 -ms-1 inline-flex min-h-11 items-center gap-1 text-sm underline-offset-4 hover:underline"
          href="/orders"
        >
          <ChevronLeft className="size-4 rtl:rotate-180" strokeWidth={1.5} />
          {t.order.all}
        </Link>
      ) : null}

      <h1 className="text-[2.125rem] leading-tight text-primary lg:text-5xl">
        {isNew ? t.order.thanks : t.order.number(order.id)}
      </h1>
      {isNew ? (
        <div className="mt-4 max-w-2xl text-lg" role="status">
          <p>{t.order.thanksText(formatPhone(order.customerPhone))}</p>
          {!user ? <p className="mt-2 text-muted-foreground">{t.order.keepLink}</p> : null}
        </div>
      ) : null}

      <dl className="mt-8 flex flex-wrap gap-x-12 gap-y-4 border-y py-5">
        {isNew ? (
          <div>
            <dt className="text-sm text-muted-foreground">{t.checkout.title}</dt>
            <dd className="mt-1">n° {order.id}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-sm text-muted-foreground">{t.order.date}</dt>
          <dd className="mt-1">{formatDate(order.createdAt)}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted-foreground">{t.order.status}</dt>
          <dd className="mt-1">
            <StatusBadge status={order.status} />
          </dd>
        </div>
      </dl>

      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:items-start lg:gap-16">
        <section aria-labelledby="order-items">
          <h2 className="text-2xl" id="order-items">
            {t.order.items}
          </h2>
          <ul className="mt-2">
            {(order.items ?? []).map(
              ({ id, product, quantity, size, title, unitPrice, variant }) => {
                const details = product && typeof product === 'object' ? product : null
                return (
                  <li className="flex gap-4 border-b py-5" key={id}>
                    <ItemPhoto
                      image={
                        details
                          ? getItemImage(
                              details,
                              variant && typeof variant === 'object' ? variant : null,
                            )
                          : null
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-lg leading-tight text-primary">
                        {details?._status === 'published' ? (
                          <Link
                            className="underline-offset-4 hover:underline"
                            href={getDocumentPath('products', details.slug)}
                          >
                            {title}
                          </Link>
                        ) : (
                          title
                        )}
                      </h3>
                      {size ? <p className="mt-1 text-sm text-muted-foreground">{size}</p> : null}
                      <p className="mt-1 text-sm text-muted-foreground">
                        {t.order.quantity(quantity)}
                      </p>
                    </div>
                    <p className="font-medium">{formatPrice((unitPrice ?? 0) * quantity)}</p>
                  </li>
                )
              },
            )}
          </ul>
        </section>

        <div className="mt-10 bg-surface p-6 lg:mt-0 lg:p-8">
          <Totals
            deliveryFee={order.deliveryFee ?? 0}
            subtotal={order.subtotal ?? 0}
            total={order.amount ?? 0}
          />
          <p className="mt-4 text-sm text-muted-foreground">{t.checkout.cash}</p>
          <h2 className="mt-8 text-xl">{t.order.contact}</h2>
          <address className="mt-3 not-italic">
            {order.customerName}
            <span className="block">{formatPhone(order.customerPhone)}</span>
            <span className="block whitespace-pre-line">{order.shippingAddress?.addressLine1}</span>
          </address>
        </div>
      </div>
    </div>
  )
}
