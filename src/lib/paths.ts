/** Public URL prefix of each collection that has its own pages. */
export const collectionPaths = {
  brands: '/brand',
  categories: '/category',
  pages: '',
  posts: '/blog',
  products: '/products',
} as const

export type CollectionWithPage = keyof typeof collectionPaths

export const getDocumentPath = (
  collection: CollectionWithPage,
  slug: string | null | undefined,
): string => {
  if (!slug) return '/'
  if (collection === 'pages' && slug === 'home') return '/'

  return `${collectionPaths[collection]}/${encodeURIComponent(slug)}`
}
