'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

import { t } from '@/i18n'

type Props = {
  children: React.ReactNode
  heading: React.ReactNode
  next?: string
  previous?: string
}

/** A row that scrolls sideways, with arrows next to its heading when it does not fit. */
export const Scroller: React.FC<Props> = ({
  children,
  heading,
  next = t.product.relatedNext,
  previous = t.product.relatedPrevious,
}) => {
  const list = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ end: true, start: true })

  const update = () => {
    const element = list.current
    if (!element) return
    const position = Math.abs(element.scrollLeft)
    setEdges({
      end: position + element.clientWidth >= element.scrollWidth - 2,
      start: position <= 2,
    })
  }

  useEffect(() => {
    const element = list.current
    if (!element) return
    const observer = new ResizeObserver(update)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const move = (direction: -1 | 1) => {
    const element = list.current
    if (!element) return
    const sign = getComputedStyle(element).direction === 'rtl' ? -1 : 1
    element.scrollBy({ left: direction * sign * element.clientWidth * 0.8 })
  }

  const arrowClass =
    'flex size-11 cursor-pointer items-center justify-center rounded-full border border-primary text-primary transition-colors hover:bg-highlight disabled:cursor-default disabled:border-primary/30 disabled:bg-transparent disabled:text-primary/30 rtl:[&>svg]:rotate-180'

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-6 lg:mb-10 lg:items-center">
        {heading}
        {edges.start && edges.end ? null : (
          <div className="flex shrink-0 gap-2">
            <button
              aria-label={previous}
              className={arrowClass}
              disabled={edges.start}
              onClick={() => move(-1)}
              type="button"
            >
              <ArrowLeft className="size-5" strokeWidth={1.25} />
            </button>
            <button
              aria-label={next}
              className={arrowClass}
              disabled={edges.end}
              onClick={() => move(1)}
              type="button"
            >
              <ArrowRight className="size-5" strokeWidth={1.25} />
            </button>
          </div>
        )}
      </div>
      <ul
        className="relative -mx-4 flex snap-x snap-proximity gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 [scrollbar-width:none] motion-safe:scroll-smooth md:-mx-8 md:scroll-px-8 md:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-6 lg:px-0"
        onScroll={update}
        ref={list}
      >
        {children}
      </ul>
    </>
  )
}
