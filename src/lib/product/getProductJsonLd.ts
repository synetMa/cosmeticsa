import { getDocumentPath } from '@/lib/paths'
import { getServerSideURL } from '@/utilities/getURL'

import type { ProductDetails } from './getProduct'

/** Price, stock and rating in the form search engines read. */
export const getProductJsonLd = ({ offers, product }: ProductDetails) => {
  const site = getServerSideURL()
  const url = `${site}${getDocumentPath('products', product.slug)}`

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    aggregateRating:
      product.reviewCount && product.averageRating
        ? {
            '@type': 'AggregateRating',
            ratingValue: product.averageRating,
            reviewCount: product.reviewCount,
          }
        : undefined,
    brand:
      typeof product.brand === 'object'
        ? { '@type': 'Brand', name: product.brand.title }
        : undefined,
    description: product.shortDescription || undefined,
    image: (product.gallery ?? []).flatMap(({ image }) =>
      typeof image === 'object' && image.url ? [`${site}${image.url}`] : [],
    ),
    name: product.title,
    offers: offers.map(({ key, price, stock }) => ({
      '@type': 'Offer',
      availability: `https://schema.org/${stock > 0 ? 'InStock' : 'OutOfStock'}`,
      price: (price / 100).toFixed(2),
      priceCurrency: 'MAD',
      url: key ? `${url}?format=${encodeURIComponent(key)}` : url,
    })),
    url,
  }
}
