import type { Payload } from 'payload'

import type { User } from '@/payload-types'

import { relationId } from './relationId'

export const MAX_FAVORITES = 100
/** Keeps the favorites of visitors without account, in their own browser. */
export const wishlistCookie = 'favoris'

/** Reads "12.5.40". Anything that is not a product number is ignored. */
export const parseFavorites = (value: null | string | undefined): number[] =>
  [...new Set((value ?? '').split('.').map(Number))]
    .filter((id) => Number.isSafeInteger(id) && id > 0)
    .slice(0, MAX_FAVORITES)

export const favoritesOf = (user: Pick<User, 'wishlist'>): number[] =>
  (user.wishlist ?? []).flatMap((item) => relationId(item) ?? [])

/** Newest first, without doubles. */
export const mergeFavorites = (first: number[], second: number[]): number[] =>
  [...new Set([...first, ...second])].slice(0, MAX_FAVORITES)

/** Saves a customer's favorites, keeping only products that visitors can see. */
export const saveFavorites = async (
  payload: Payload,
  user: User,
  favorites: number[],
): Promise<number[]> => {
  const { docs } = await payload.find({
    collection: 'products',
    depth: 0,
    overrideAccess: false,
    pagination: false,
    select: {},
    where: { id: { in: favorites } },
  })
  const visible = favorites.filter((favorite) => docs.some(({ id }) => id === favorite))
  await payload.update({
    id: user.id,
    collection: 'users',
    data: { wishlist: visible },
    depth: 0,
    overrideAccess: false,
    user,
  })

  return visible
}
