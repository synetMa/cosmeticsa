import { UserRound } from 'lucide-react'
import Link from 'next/link'
import React, { Suspense } from 'react'

import { Cart } from '@/components/Cart'
import { StoreLogo } from '@/components/StoreLogo'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { getHeaderMenu, getStore } from '@/lib/navigation'
import { getCachedGlobal } from '@/utilities/getGlobals'

import { DesktopMenu } from './DesktopMenu'
import { MobileMenu } from './MobileMenu'
import { SearchPanel } from './SearchPanel'

export async function Header() {
  const [store, menu, announcement] = await Promise.all([
    getStore(),
    getHeaderMenu(),
    getCachedGlobal('announcement')(),
  ])

  return (
    <>
      {announcement.enabled && announcement.text ? (
        <div className="bg-primary px-4 py-1.5 text-center text-xs text-primary-foreground lg:py-3 lg:text-base lg:leading-5">
          {announcement.url ? (
            <Link
              className="underline-offset-4 outline-current hover:underline"
              href={announcement.url}
            >
              {announcement.text}
            </Link>
          ) : (
            announcement.text
          )}
        </div>
      ) : null}

      <header className="relative z-20 bg-background">
        <div className="container flex h-14 items-center gap-4 lg:h-20 lg:gap-6 xl:gap-12">
          <StoreLogo
            className="text-xl text-primary lg:text-2xl xl:text-[1.75rem]"
            logo={store.logo}
            name={store.name}
          />

          <DesktopMenu items={menu} />

          <div className="-me-3 ms-auto flex shrink-0 items-center lg:gap-2">
            <SearchPanel />
            <Cart />
            <Button asChild className="hidden lg:inline-flex" size="icon" variant="icon">
              <Link aria-label={t.account.title} href="/account">
                <UserRound />
              </Link>
            </Button>
            <Suspense fallback={null}>
              <MobileMenu items={menu} />
            </Suspense>
          </div>
        </div>
      </header>
    </>
  )
}
