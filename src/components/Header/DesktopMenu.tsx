'use client'

import { ChevronDown } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useState } from 'react'

import type { NavItem, NavLink } from '@/lib/navigation'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

const newTabProps = ({ newTab }: NavLink) =>
  newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}

export const DesktopMenu: React.FC<{ items: NavItem[] }> = ({ items }) => (
  <nav aria-label={t.header.navigation} className="hidden shrink-0 lg:block">
    <ul className="flex items-center gap-4 text-sm whitespace-nowrap uppercase xl:gap-8 xl:text-[0.9375rem] tracking-label">
      {items.map((item) => (
        <MenuItem item={item} key={item.id} />
      ))}
    </ul>
  </nav>
)

/** Opens on hover with a mouse, or with the arrow button on keyboard and touch. */
const MenuItem: React.FC<{ item: NavItem }> = ({ item }) => {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const hasSubmenu = item.children.length > 0
  const submenuId = `submenu-${item.id}`

  return (
    <li
      className="relative flex items-center"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setIsOpen(false)
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setIsOpen(true)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') setIsOpen(false)
      }}
    >
      <Link
        aria-current={pathname === item.href ? 'page' : undefined}
        className="py-3 underline-offset-8 hover:underline"
        href={item.href}
        onClick={() => setIsOpen(false)}
        {...newTabProps(item)}
      >
        {item.label}
      </Link>

      {hasSubmenu ? (
        <>
          <button
            aria-controls={submenuId}
            aria-expanded={isOpen}
            aria-label={t.header.submenu(item.label)}
            className="-me-2 cursor-pointer p-2"
            onClick={() => setIsOpen((open) => !open)}
            type="button"
          >
            <ChevronDown
              className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
              strokeWidth={1.5}
            />
          </button>

          <ul
            className="absolute start-0 top-full max-h-[70vh] min-w-56 overflow-y-auto border bg-background py-3 text-base normal-case tracking-normal shadow-lg shadow-primary/10"
            hidden={!isOpen}
            id={submenuId}
          >
            {item.children.map((child) => (
              <li key={child.id}>
                <Link
                  aria-current={pathname === child.href ? 'page' : undefined}
                  className={cn(
                    'block px-5 py-2 -outline-offset-2 hover:bg-highlight',
                    child.nested && 'ps-9 text-muted-foreground',
                  )}
                  href={child.href}
                  onClick={() => setIsOpen(false)}
                  {...newTabProps(child)}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </li>
  )
}
