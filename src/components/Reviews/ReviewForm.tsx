'use client'

import { ImagePlus, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useId, useRef, useState, useTransition } from 'react'

import { Star } from '@/components/Rating'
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
import { MAX_PHOTOS, MAX_REVIEW_LENGTH } from '@/lib/reviews/filters'
import { cn } from '@/utilities/cn'

import { submitReviewAction } from './actions'
import { shrinkPhoto } from './shrinkPhoto'

type Props = {
  /** Where to come back after signing in. */
  path: string
  productID: number
  status: 'done' | 'guest' | 'open'
}

export const ReviewForm: React.FC<Props> = ({ path, productID, status }) => {
  if (status === 'done') {
    return <p className="text-sm text-muted-foreground">{t.reviewForm.already}</p>
  }
  if (status === 'guest') {
    return (
      <Button asChild variant="outline">
        <Link href={`/login?redirect=${encodeURIComponent(path)}`}>{t.reviews.write}</Link>
      </Button>
    )
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button type="button" variant="outline">
          {t.reviews.write}
        </Button>
      </SheetTrigger>
      <SheetContent className="gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t.reviewForm.title}</SheetTitle>
          <SheetDescription>{t.reviewForm.intro}</SheetDescription>
        </SheetHeader>
        <Form path={path} productID={productID} />
      </SheetContent>
    </Sheet>
  )
}

type Photo = { file: File; url: string }

const Form: React.FC<{ path: string; productID: number }> = ({ path, productID }) => {
  const id = useId()
  const router = useRouter()
  const [rating, setRating] = useState(0)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [message, setMessage] = useState<null | string>(null)
  const [isSent, setIsSent] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [isReading, setIsReading] = useState(false)
  const urls = useRef<string[]>([])

  useEffect(() => {
    const created = urls.current
    return () => created.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const addPhotos = async (files: File[]) => {
    setMessage(null)
    setIsReading(true)
    const added: Photo[] = []
    for (const file of files.slice(0, MAX_PHOTOS - photos.length)) {
      try {
        const small = await shrinkPhoto(file)
        const url = URL.createObjectURL(small)
        urls.current.push(url)
        added.push({ file: small, url })
      } catch {
        setMessage(t.reviewForm.photoError)
      }
    }
    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS))
    setIsReading(false)
  }

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = String(new FormData(event.currentTarget).get('text') ?? '').trim()
    if (!rating || !text) {
      setMessage(t.reviewForm.invalid)
      return
    }

    const form = new FormData()
    form.set('product', String(productID))
    form.set('rating', String(rating))
    form.set('text', text)
    for (const { file } of photos) form.append('photos', file)

    setMessage(null)
    startTransition(async () => {
      const result = await submitReviewAction(form).catch(() => 'error' as const)
      if (result === 'ok') setIsSent(true)
      else if (result === 'login') {
        router.push(`/login?redirect=${encodeURIComponent(path)}`)
      } else {
        setMessage(
          {
            duplicate: t.reviewForm.already,
            error: t.reviewForm.error,
            invalid: t.reviewForm.invalid,
          }[result],
        )
      }
    })
  }

  if (isSent) {
    return (
      <p className="px-4 py-6 text-lg" role="status">
        {t.reviewForm.success}
      </p>
    )
  }

  return (
    <form className="flex flex-col gap-7 px-4 pt-2 pb-8" noValidate onSubmit={submit}>
      <fieldset>
        <legend className="mb-1 font-medium">{t.reviewForm.rating}</legend>
        <div className="-ms-1.5 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              className="cursor-pointer rounded-full p-1.5 has-focus-visible:outline-2 has-focus-visible:outline-ring"
              key={value}
            >
              <input
                checked={rating === value}
                className="sr-only"
                name="rating"
                onChange={() => setRating(value)}
                type="radio"
              />
              <span className="sr-only">{t.reviews.starCount(value)}</span>
              <Star className={cn('size-8', value <= rating ? 'text-star' : 'text-border')} />
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label className="mb-2 block font-medium" htmlFor={`${id}-text`}>
          {t.reviewForm.text}
        </label>
        <textarea
          className="min-h-36 w-full rounded-2xl border border-input bg-background px-4 py-3 text-base"
          id={`${id}-text`}
          maxLength={MAX_REVIEW_LENGTH}
          name="text"
        />
      </div>

      <div>
        <div className="flex flex-wrap gap-2">
          {photos.map(({ url }, index) => (
            <div className="relative" key={url}>
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
              <img alt="" className="size-20 object-cover" src={url} />
              <button
                aria-label={t.reviewForm.removePhoto(index + 1)}
                className="absolute end-0 top-0 flex size-8 cursor-pointer items-center justify-center rounded-full bg-background/90 text-primary"
                onClick={() => setPhotos((current) => current.filter((item) => item.url !== url))}
                type="button"
              >
                <X className="size-4" strokeWidth={1.5} />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS ? (
            <label className="flex size-20 cursor-pointer items-center justify-center border border-dashed border-input text-primary hover:bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
              <span className="sr-only">{t.reviewForm.addPhotos}</span>
              <ImagePlus aria-hidden className="size-6" strokeWidth={1.25} />
              <input
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={isReading}
                multiple
                onChange={(event) => {
                  void addPhotos([...(event.target.files ?? [])])
                  event.target.value = ''
                }}
                type="file"
              />
            </label>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{t.reviewForm.photosHelp(MAX_PHOTOS)}</p>
      </div>

      <p className="text-sm font-medium text-destructive empty:hidden" role="alert">
        {message}
      </p>
      <Button disabled={isPending || isReading} size="lg" type="submit">
        {isPending ? t.reviewForm.sending : t.reviewForm.send}
      </Button>
    </form>
  )
}
