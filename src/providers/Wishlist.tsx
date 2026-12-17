'use client'

import { useRouter } from 'next/navigation'
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react'
import { toast } from 'sonner'

import { mergeFavoritesAction, setFavoriteAction } from '@/components/Wishlist/actions'
import { t } from '@/i18n'
import { favoritesOf, parseFavorites, wishlistCookie } from '@/lib/wishlist'

import { useAuth } from './Auth'

type WishlistContext = {
  favorites: number[]
  toggle: (product: number) => Promise<void>
}

const Context = createContext<WishlistContext>({ favorites: [], toggle: async () => {} })

const noUpdates = () => () => {}
const readCookie = () =>
  document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${wishlistCookie}=`))
    ?.slice(wishlistCookie.length + 1) ?? ''

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const router = useRouter()
  const inBrowser = useSyncExternalStore(noUpdates, readCookie, () => '')
  const owner = user?.id ?? null
  // The latest list from the server, for this account or this browser only.
  const [saved, setSaved] = useState<{ list: number[]; owner: null | number } | null>(null)
  const favorites = useMemo(
    () =>
      saved?.owner === owner && saved
        ? saved.list
        : user
          ? favoritesOf(user)
          : parseFavorites(inBrowser),
    [inBrowser, owner, saved, user],
  )

  useEffect(() => {
    if (!owner || !readCookie()) return
    void mergeFavoritesAction().then((list) => list && setSaved({ list, owner }))
  }, [owner])

  const toggle = useCallback(
    async (product: number) => {
      const isFavorite = !favorites.includes(product)
      const list = await setFavoriteAction(product, isFavorite).catch(() => null)
      if (!list) {
        toast.error(t.wishlist.error)
        return
      }
      setSaved({ list, owner })
      if (isFavorite) {
        toast.success(t.wishlist.added, {
          action: { label: t.wishlist.view, onClick: () => router.push('/wishlist') },
        })
      }
    },
    [favorites, owner, router],
  )

  const value = useMemo(() => ({ favorites, toggle }), [favorites, toggle])
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export const useWishlist = () => useContext(Context)
