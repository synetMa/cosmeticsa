'use server'

import { getSession } from '@/lib/session'
import {
  favoritesOf,
  mergeFavorites,
  parseFavorites,
  saveFavorites,
  wishlistCookie,
} from '@/lib/wishlist'
import { cookies } from 'next/headers'

const writeCookie = async (favorites: number[]) => {
  const jar = await cookies()
  if (!favorites.length) return jar.delete(wishlistCookie)
  // Read by the heart buttons in the browser, so it is not httpOnly. It holds product numbers only.
  jar.set(wishlistCookie, favorites.join('.'), {
    maxAge: 60 * 60 * 24 * 180,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
}

const readCookie = async () => parseFavorites((await cookies()).get(wishlistCookie)?.value)

/** Adds or removes one product. Returns the new list, or null when it failed. */
export const setFavoriteAction = async (
  product: number,
  isFavorite: boolean,
): Promise<null | number[]> => {
  if (!Number.isSafeInteger(product) || product <= 0) return null
  const { payload, user } = await getSession()

  try {
    const current = user ? favoritesOf(user) : await readCookie()
    const others = current.filter((id) => id !== product)
    const next = isFavorite ? mergeFavorites([product], others) : others
    if (user) return await saveFavorites(payload, user, next)
    await writeCookie(next)
    return next
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Wishlist not saved' })
    return null
  }
}

/** After signing in: moves the browser's favorites into the account. */
export const mergeFavoritesAction = async (): Promise<null | number[]> => {
  const { payload, user } = await getSession()
  if (!user) return null

  const saved = favoritesOf(user)
  const fromBrowser = await readCookie()
  if (!fromBrowser.length) return saved
  try {
    const merged = await saveFavorites(payload, user, mergeFavorites(fromBrowser, saved))
    await writeCookie([])
    return merged
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Wishlist not merged' })
    return saved
  }
}
