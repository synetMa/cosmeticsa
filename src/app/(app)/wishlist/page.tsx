import { cookies } from 'next/headers'
import Link from 'next/link'
import React from 'react'

import { AccountShell } from '@/components/Account/Shells'
import { ProductCard } from '@/components/ProductCard'
import { productCardSelect } from '@/components/ProductCard/select'
import { Button } from '@/components/ui/button'
import { FavoriteButton } from '@/components/Wishlist/FavoriteButton'
import { t } from '@/i18n'
import { privatePage } from '@/lib/pageMetadata'
import { getSession } from '@/lib/session'
import { cn } from '@/utilities/cn'
import { favoritesOf, parseFavorites, wishlistCookie } from '@/lib/wishlist'

export const generateMetadata = privatePage(t.wishlist.title)

export default async function WishlistPage() {
  const { payload, user } = await getSession()
  const favorites = user
    ? favoritesOf(user)
    : parseFavorites((await cookies()).get(wishlistCookie)?.value)
  const { docs } = favorites.length
    ? await payload.find({
        collection: 'products',
        depth: 1,
        overrideAccess: false,
        pagination: false,
        select: productCardSelect,
        where: { id: { in: favorites } },
      })
    : { docs: [] }
  const products = favorites.flatMap((id) => docs.find((product) => product.id === id) ?? [])

  const content = products.length ? (
    <ul
      className={cn(
        'grid grid-cols-2 gap-x-4 gap-y-8 lg:gap-x-6 lg:gap-y-14',
        user ? 'lg:grid-cols-3' : 'lg:grid-cols-4',
      )}
    >
      {products.map((product) => (
        <li className="relative" key={product.id}>
          <ProductCard product={product} />
          <FavoriteButton
            className="absolute start-0 top-0 z-10 size-11 border-transparent lg:start-2 lg:top-2"
            productID={product.id}
          />
        </li>
      ))}
    </ul>
  ) : (
    <div className="flex flex-col items-start gap-6">
      <p className="max-w-xl text-lg text-muted-foreground">{t.wishlist.empty}</p>
      <Button asChild size="lg">
        <Link href="/shop">{t.cart.discover}</Link>
      </Button>
    </div>
  )

  if (user) return <AccountShell title={t.wishlist.title}>{content}</AccountShell>

  return (
    <div className="container py-10 lg:py-16">
      <h1 className="text-[2.125rem] leading-tight text-primary lg:text-5xl">{t.wishlist.title}</h1>
      <p className="mt-4 mb-10 text-muted-foreground">
        <Link className="underline underline-offset-4" href="/login?redirect=%2Fwishlist">
          {t.wishlist.guest}
        </Link>
      </p>
      {content}
    </div>
  )
}
