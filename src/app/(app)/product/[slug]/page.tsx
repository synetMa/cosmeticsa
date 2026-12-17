import type { Metadata } from 'next'

import configPromise from '@payload-config'
import { draftMode, headers } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React, { cache } from 'react'

import { Disclosure } from '@/components/Disclosure'
import { SocialGallery } from '@/components/Home/SocialGallery'
import { Newsletter } from '@/components/Newsletter'
import { BuyBox } from '@/components/ProductPage/BuyBox'
import { Gallery } from '@/components/ProductPage/Gallery'
import { OfferProvider } from '@/components/ProductPage/OfferProvider'
import { ProductFaq } from '@/components/ProductPage/ProductFaq'
import { RelatedProducts } from '@/components/ProductPage/RelatedProducts'
import { TrustIcons } from '@/components/ProductPage/TrustIcons'
import { Rating } from '@/components/Rating'
import { Reviews, reviewsID } from '@/components/Reviews'
import { hasContent, StoreText } from '@/components/StoreText'
import { t } from '@/i18n'
import { getStore } from '@/lib/navigation'
import { getDocumentPath } from '@/lib/paths'
import { getProduct } from '@/lib/product/getProduct'
import { getProductJsonLd } from '@/lib/product/getProductJsonLd'
import { relationId } from '@/lib/relationId'
import { getServerSideURL } from '@/utilities/getURL'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ format?: string | string[] }>
}

const loadProduct = cache(async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayload({ config: configPromise })
  return getProduct({ draft, payload, slug: decodeURIComponent(slug) })
})

export default async function ProductPage({ params, searchParams }: Props) {
  const details = await loadProduct((await params).slug)
  if (!details) notFound()

  const { groups, offers, product } = details
  const payload = await getPayload({ config: configPromise })
  const [{ user }, store, { format }] = await Promise.all([
    payload.auth({ headers: await headers() }),
    getStore(),
    searchParams,
  ])
  const brand = typeof product.brand === 'object' ? product.brand : null
  const images = (product.gallery ?? []).flatMap(({ image, variantOption }) =>
    typeof image === 'object' && image.url
      ? [
          {
            alt: image.alt,
            isJpeg: image.mimeType === 'image/jpeg',
            optionID: relationId(variantOption),
            url: image.url,
          },
        ]
      : [],
  )
  const sections = [
    { content: product.description, title: t.product.details },
    { content: product.benefits, title: t.product.benefits },
    { content: product.howToUse, title: t.product.howToUse },
    { content: product.ingredients, title: t.product.ingredients },
  ]

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProductJsonLd(details)).replace(/</g, '\\u003c'),
        }}
        type="application/ld+json"
      />
      <OfferProvider
        initialKey={Array.isArray(format) ? format[0] : format}
        key={product.id}
        offers={offers}
      >
        <div className="container pb-14 lg:grid lg:grid-cols-[minmax(0,1.355fr)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:pt-14 lg:pb-24">
          <Gallery
            badge={product.badge && typeof product.badge === 'object' ? product.badge.title : null}
            images={images}
          />

          <div className="mt-8 lg:mt-0">
            {brand ? (
              <Link
                className="text-xs uppercase tracking-label text-muted-foreground underline-offset-4 hover:underline lg:text-sm"
                href={getDocumentPath('brands', brand.slug)}
              >
                {brand.title}
              </Link>
            ) : null}
            <h1 className="mt-2 text-[2.125rem] leading-[1.1] text-primary lg:text-[2.75rem]">
              {product.title}
            </h1>
            {product.reviewCount && product.averageRating ? (
              <a
                className="mt-4 inline-block underline-offset-4 hover:underline"
                href={`#${reviewsID}`}
              >
                <Rating
                  className="text-base"
                  count={product.reviewCount}
                  label={t.reviews.count(product.reviewCount)}
                  rating={product.averageRating}
                />
              </a>
            ) : null}

            <BuyBox deliveryNote={store.deliveryNote} groups={groups} productID={product.id}>
              {product.shortDescription ? (
                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground lg:text-base">
                  {product.shortDescription}
                </p>
              ) : null}
            </BuyBox>

            <TrustIcons items={product.trustIcons} />

            <div className="mt-6 border-t">
              {sections.map(({ content, title }, index) =>
                hasContent(content) ? (
                  <Disclosure
                    defaultOpen={index === 0}
                    key={title}
                    title={title}
                    titleClassName="font-medium"
                  >
                    <StoreText content={content} />
                  </Disclosure>
                ) : null,
              )}
            </div>
          </div>
        </div>
      </OfferProvider>

      <Reviews payload={payload} product={product} user={user} />
      <RelatedProducts payload={payload} product={product} />
      <ProductFaq payload={payload} productID={product.id} />
      <Newsletter />
      <SocialGallery />
    </>
  )
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const details = await loadProduct((await params).slug)
  if (!details) notFound()

  const { product } = details
  const title = product.meta?.title || `${product.title} | ${(await getStore()).name}`
  const description = product.meta?.description || product.shortDescription || undefined
  const image = product.meta?.image || product.gallery?.[0]?.image
  const url = `${getServerSideURL()}${getDocumentPath('products', product.slug)}`

  return {
    alternates: { canonical: url },
    description,
    openGraph: await mergeOpenGraph({
      description,
      images:
        image && typeof image === 'object' && image.url
          ? [{ url: `${getServerSideURL()}${image.url}` }]
          : undefined,
      title,
      url,
    }),
    robots: product._status === 'published' ? undefined : { follow: false, index: false },
    title,
  }
}
