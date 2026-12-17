'use client'

import { ChevronDown, MenuIcon } from 'lucide-react'
import Link from 'next/link'
import React, { useState } from 'react'

import type { NavItem } from '@/lib/navigation'

import { LogoutButton } from '@/components/Account/LogoutButton'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { t } from '@/i18n'
import { useAuth } from '@/providers/Auth'
import { cn } from '@/utilities/cn'

export const MobileMenu: React.FC<{ items: NavItem[] }> = ({ items }) => {
  const { user } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const close = () => setIsOpen(false)

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <Button
          aria-label={t.header.openMenu}
          className="lg:hidden"
          size="icon"
          type="button"
          variant="icon"
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>

      <SheetContent className="gap-0 overflow-y-auto lg:hidden">
        <SheetHeader className="h-14 shrink-0 justify-center py-0">
          <SheetTitle>{t.header.menu}</SheetTitle>
          <SheetDescription className="sr-only">{t.header.navigation}</SheetDescription>
        </SheetHeader>

        <nav aria-label={t.header.navigation} className="px-4">
          <ul className="divide-y border-y">
            {items.map((item) => (
              <li key={item.id}>
                {item.children.length ? (
                  <details className="group">
                    <summary className="flex min-h-13 cursor-pointer list-none items-center justify-between uppercase tracking-label [&::-webkit-details-marker]:hidden">
                      {item.label}
                      <ChevronDown
                        className="size-5 transition-transform group-open:rotate-180"
                        strokeWidth={1.5}
                      />
                    </summary>
                    <ul className="pb-3">
                      {[{ ...item, nested: false }, ...item.children].map((child, index) => (
                        <li key={index}>
                          <Link
                            className={cn(
                              'flex min-h-11 items-center ps-4',
                              child.nested && 'ps-8 text-muted-foreground',
                            )}
                            href={child.href}
                            onClick={close}
                          >
                            {index === 0 ? t.header.seeAll : child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <Link
                    className="flex min-h-13 items-center uppercase tracking-label"
                    href={item.href}
                    onClick={close}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 px-4 py-8">
          <h2 className="text-xl">{t.account.title}</h2>
          {user ? (
            <>
              <ul>
                {[
                  ['/orders', t.account.orders],
                  ['/wishlist', t.wishlist.title],
                  ['/account/addresses', t.account.addresses],
                  ['/account', t.account.manage],
                ].map(([href, label]) => (
                  <li key={href}>
                    <Link className="flex min-h-11 items-center" href={href} onClick={close}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <LogoutButton />
            </>
          ) : (
            <>
              <Button asChild>
                <Link href="/login" onClick={close}>
                  {t.account.login}
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/create-account" onClick={close}>
                  {t.account.create}
                </Link>
              </Button>
              <Link
                className="flex min-h-11 items-center underline underline-offset-4"
                href="/wishlist"
                onClick={close}
              >
                {t.wishlist.title}
              </Link>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
