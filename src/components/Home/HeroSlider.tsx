'use client'

import useEmblaCarousel from 'embla-carousel-react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import React, { useEffect, useState } from 'react'

import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

type Props = {
  children: React.ReactNode
  /** Time on each slide. 0 turns automatic movement off. */
  seconds: number
  titles: string[]
}

const arrowClass =
  'hidden size-12 cursor-pointer items-center justify-center rounded-full border border-white/70 transition-colors hover:bg-white hover:text-primary lg:flex rtl:[&>svg]:rotate-180'

/**
 * The bar of the current slide fills up, then the next slide comes. It waits while the mouse or
 * the keyboard is on the slider, and never moves by itself for people who turned animations off.
 */
export const HeroSlider: React.FC<Props> = ({ children, seconds, titles }) => {
  const slides = React.Children.toArray(children)
  const isSlider = slides.length > 1
  const [track, slider] = useEmblaCarousel({
    active: isSlider,
    breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } },
    duration: 35,
    loop: true,
  })
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [isHeld, setIsHeld] = useState(false)

  useEffect(() => {
    if (!slider) return
    const update = () => setCurrent(slider.selectedScrollSnap())
    slider.on('select', update).on('reInit', update)
    return () => {
      slider.off('select', update).off('reInit', update)
    }
  }, [slider])

  return (
    <section
      aria-label={t.home.slider}
      aria-roledescription={isSlider ? 'carousel' : undefined}
      className="relative bg-primary text-white [--ring:#ffffff]"
      onBlur={() => setIsHeld(false)}
      onFocus={(event) => setIsHeld(event.target.matches(':focus-visible'))}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setIsHeld(true)}
      onPointerLeave={() => setIsHeld(false)}
    >
      <div className="overflow-hidden" ref={track}>
        <div
          aria-live={isPaused || !seconds ? 'polite' : 'off'}
          className="flex h-[min(43.5rem,83svh)] min-h-128 touch-pan-y md:h-[clamp(28rem,36.8vw,44rem)] md:min-h-0"
        >
          {slides.map((slide, index) => (
            <div
              aria-label={isSlider ? t.home.slide(index + 1, slides.length) : undefined}
              className="relative isolate min-w-0 shrink-0 grow-0 basis-full overflow-hidden"
              inert={index !== current}
              key={index}
              role={isSlider ? 'group' : undefined}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      {isSlider ? (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 lg:bottom-6">
          <div className="container flex items-center justify-between *:pointer-events-auto">
            <div className="-ms-2 flex items-center">
              {titles.map((title, index) => (
                <button
                  aria-current={index === current ? 'true' : undefined}
                  aria-label={t.home.goToSlide(index + 1, title)}
                  className="flex h-11 cursor-pointer items-center px-2"
                  key={index}
                  onClick={() => slider?.scrollTo(index)}
                  type="button"
                >
                  <span
                    className={cn(
                      'block h-1.5 overflow-hidden rounded-full bg-white/45 transition-[width] duration-300',
                      index === current ? 'w-12' : 'w-1.5 outline outline-white/0',
                    )}
                  >
                    {index === current ? (
                      <span
                        className={cn(
                          'block size-full rounded-full bg-white',
                          seconds > 0 &&
                            !isPaused &&
                            'origin-left motion-safe:animate-[hero-progress_linear_both] rtl:origin-right',
                        )}
                        onAnimationEnd={() => slider?.scrollNext()}
                        style={{
                          animationDuration: `${seconds}s`,
                          animationPlayState: isHeld ? 'paused' : 'running',
                        }}
                      />
                    ) : null}
                  </span>
                </button>
              ))}
              {seconds > 0 ? (
                <button
                  aria-label={isPaused ? t.home.play : t.home.pause}
                  className="flex size-11 cursor-pointer items-center justify-center motion-reduce:hidden"
                  onClick={() => setIsPaused(!isPaused)}
                  type="button"
                >
                  {isPaused ? (
                    <Play className="size-4 fill-current" strokeWidth={1.5} />
                  ) : (
                    <Pause className="size-4 fill-current" strokeWidth={1.5} />
                  )}
                </button>
              ) : null}
            </div>
            <div className="flex gap-2">
              <button
                aria-label={t.home.previousSlide}
                className={arrowClass}
                onClick={() => slider?.scrollPrev()}
                type="button"
              >
                <ArrowLeft className="size-5" strokeWidth={1.25} />
              </button>
              <button
                aria-label={t.home.nextSlide}
                className={arrowClass}
                onClick={() => slider?.scrollNext()}
                type="button"
              >
                <ArrowRight className="size-5" strokeWidth={1.25} />
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
