import type { Payload } from 'payload'

import type { Post, PostsSelect } from '@/payload-types'

import { productCardSelect } from '@/components/ProductCard/select'
import { relationId } from '@/lib/relationId'

/** One large article and three rows of three on the first page. */
export const postsPerPage = 10

/** What a card needs. Use with `depth: 1` so the image is filled in. */
export const postCardSelect = {
  coverImage: true,
  excerpt: true,
  publishedAt: true,
  slug: true,
  title: true,
} as const satisfies PostsSelect

export type CardPost = { id: number } & Pick<Post, keyof typeof postCardSelect>

const newestFirst = ['-publishedAt', '-id']

/** Published articles, newest first. */
export const findPosts = (payload: Payload, page = 1) =>
  payload.find({
    collection: 'posts',
    depth: 1,
    limit: postsPerPage,
    overrideAccess: false,
    page,
    select: postCardSelect,
    sort: newestFirst,
  })

type GetPostArgs = {
  /** Admin preview: unpublished changes are shown too. */
  draft?: boolean
  payload: Payload
  slug: string
}

export const getPost = async ({ draft = false, payload, slug }: GetPostArgs) => {
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  return docs[0] ?? null
}

/** The latest other articles. */
export const findMorePosts = async (payload: Payload, post: Post): Promise<CardPost[]> => {
  const { docs } = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 3,
    overrideAccess: false,
    pagination: false,
    select: postCardSelect,
    sort: newestFirst,
    where: { id: { not_equals: post.id } },
  })
  return docs
}

/** Products chosen for the article, in the order of the admin, without the unpublished ones. */
export const findPostProducts = async (payload: Payload, post: Post) => {
  const chosen = (post.relatedProducts ?? []).flatMap((item) => relationId(item) ?? [])
  if (!chosen.length) return []

  const { docs } = await payload.find({
    collection: 'products',
    depth: 1,
    overrideAccess: false,
    pagination: false,
    select: productCardSelect,
    where: { id: { in: chosen } },
  })
  return docs.sort((a, b) => chosen.indexOf(a.id) - chosen.indexOf(b.id))
}
