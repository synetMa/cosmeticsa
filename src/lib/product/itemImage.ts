import type { Media, Product, Variant } from '@/payload-types'

import { relationId } from '@/lib/relationId'

export type ItemImage = { isJpeg: boolean; url: string }

/** Photo of a product in a cart or an order: the chosen size's own photo, or the first one. */
export const getItemImage = (
  product: Pick<Product, 'gallery'>,
  variant?: null | Pick<Variant, 'options'>,
): ItemImage | null => {
  const options = (variant?.options ?? []).map(relationId)
  const photos = product.gallery ?? []
  const ownPhoto = photos.find(
    ({ variantOption }) => variantOption && options.includes(relationId(variantOption)),
  )
  const image = (ownPhoto ?? photos[0])?.image as Media | number | undefined

  return image && typeof image === 'object' && image.url
    ? { isJpeg: image.mimeType === 'image/jpeg', url: image.url }
    : null
}

/** Address of a product with its size already chosen. Same key as `getProduct` builds. */
export const getSizeKey = (variant?: null | Pick<Variant, 'options'>): string =>
  (variant?.options ?? [])
    .flatMap((option) => (typeof option === 'object' ? option.value : []))
    .join('_')
