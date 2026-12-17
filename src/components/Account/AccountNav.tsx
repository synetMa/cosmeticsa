'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

import { LogoutButton } from './LogoutButton'

const links = [
  ['/account', t.account.manage],
  ['/orders', t.account.orders],
  ['/account/addresses', t.account.addresses],
  ['/wishlist', t.wishlist.title],
]

export const AccountNav: React.FC = () => {
  const pathname = usePathname()
  const list = useRef<HTMLUListElement>(null)

  // On a phone the row scrolls sideways: keep the current page in sight.
  useEffect(() => {
    const current = list.current?.querySelector('[aria-current]')?.parentElement
    if (current) list.current?.scrollTo({ left: current.offsetLeft - 64 })
  }, [pathname])

  return (
    <nav aria-label={t.account.navigation} className="mb-8 lg:mb-0">
      <ul
        ref={list}
        className="relative -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 whitespace-nowrap [scrollbar-width:none] lg:mx-0 lg:flex-col lg:gap-1 lg:px-0"
      >
        {links.map(([href, label]) => (
          <li key={href}>
            <Link
              aria-current={pathname === href ? 'page' : undefined}
              className={cn(
                'flex h-11 items-center rounded-full border px-5 lg:border-transparent',
                pathname === href ? 'border-transparent bg-highlight' : 'hover:bg-surface',
              )}
              href={href}
            >
              {label}
            </Link>
          </li>
        ))}
        <li>
          <LogoutButton
            className="px-5 text-base font-normal tracking-normal normal-case"
            variant="link"
          />
        </li>
      </ul>
    </nav>
  )
}
