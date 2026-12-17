import type { Payload } from 'payload'

import React from 'react'

import { Disclosure } from '@/components/Disclosure'
import { StoreText } from '@/components/StoreText'
import { t } from '@/i18n'

type Props = { payload: Payload; productID?: number; title?: string }

/** Questions for every product and, on a product page, those written for it. */
export const Faq: React.FC<Props> = async ({ payload, productID, title = t.product.faq }) => {
  const { docs } = await payload.find({
    collection: 'faqs',
    depth: 0,
    overrideAccess: false,
    pagination: false,
    sort: '_order',
    where: {
      or: [
        { showOnAllProducts: { equals: true } },
        ...(productID ? [{ products: { in: [productID] } }] : []),
      ],
    },
  })
  if (!docs.length) return null

  return (
    <section className="container gap-12 pt-2 pb-14 lg:grid lg:grid-cols-2 lg:py-24">
      <h2 className="mb-3 max-w-[10em] text-[1.75rem] leading-tight text-primary lg:text-5xl">
        {title}
      </h2>
      <div>
        {docs.map(({ id, answer, question }, index) => (
          <Disclosure
            defaultOpen={index === 0}
            key={id}
            title={question}
            titleClassName="font-serif text-lg leading-snug lg:text-[1.375rem]"
          >
            <StoreText content={answer} />
          </Disclosure>
        ))}
      </div>
    </section>
  )
}
