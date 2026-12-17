'use client'

import { SearchIcon, XIcon } from 'lucide-react'
import Form from 'next/form'
import React, { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

/** Search box that opens under the header. Results show in the shop until Phase 7. */
export const SearchPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) input.current?.focus()
  }, [isOpen])

  return (
    <>
      <Button
        aria-controls="header-search"
        aria-expanded={isOpen}
        aria-label={isOpen ? t.common.close : t.header.search}
        onClick={() => setIsOpen((open) => !open)}
        ref={button}
        size="icon"
        type="button"
        variant="icon"
      >
        {isOpen ? <XIcon /> : <SearchIcon />}
      </Button>

      <div
        className="absolute inset-x-0 top-full border-y bg-background py-4 lg:py-6"
        hidden={!isOpen}
        id="header-search"
        onKeyDown={(event) => {
          if (event.key !== 'Escape') return
          setIsOpen(false)
          button.current?.focus()
        }}
      >
        <Form action="/shop" className="container" onSubmit={() => setIsOpen(false)} role="search">
          <div className="mx-auto flex max-w-2xl items-center rounded-full border border-input ps-5 pe-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
            <input
              aria-label={t.header.searchPlaceholder}
              className="h-12 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
              name="q"
              placeholder={t.header.searchPlaceholder}
              ref={input}
              required
              type="search"
            />
            <Button size="sm" type="submit">
              {t.header.search}
            </Button>
          </div>
        </Form>
      </div>
    </>
  )
}
