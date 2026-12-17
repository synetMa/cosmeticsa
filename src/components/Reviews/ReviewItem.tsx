'use client'

import { BadgeCheck, ThumbsDown, ThumbsUp } from 'lucide-react'
import Image from 'next/image'
import React, { useState, useTransition } from 'react'
import { toast } from 'sonner'

import type { ReviewView } from '@/lib/reviews/filters'

import { RatingStars } from '@/components/Rating'
import { t } from '@/i18n'
import { cn } from '@/utilities/cn'

import { voteReviewAction } from './actions'
import { PhotoDialog } from './PhotoDialog'

export const ReviewItem: React.FC<{ review: ReviewView }> = ({ review }) => {
  const [votes, setVotes] = useState({
    helpful: review.helpful,
    notHelpful: review.notHelpful,
    vote: review.vote,
  })
  const [isVoting, startVote] = useTransition()

  const vote = (value: 'down' | 'up') =>
    startVote(async () => {
      const result = await voteReviewAction(review.id, value).catch(
        () => ({ error: 'failed' }) as const,
      )
      if (!('error' in result)) setVotes(result)
      else toast.error(result.error === 'login' ? t.reviews.loginToVote : t.reviews.voteError)
    })

  const voteButton = (value: 'down' | 'up', count: number) => {
    const Icon = value === 'up' ? ThumbsUp : ThumbsDown
    return (
      <button
        aria-pressed={votes.vote === value}
        className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 disabled:cursor-default"
        disabled={isVoting}
        onClick={() => vote(value)}
        type="button"
      >
        <Icon
          aria-hidden
          className={cn('size-4', votes.vote === value && 'fill-highlight text-primary')}
          strokeWidth={1.5}
        />
        <span className="sr-only">
          {value === 'up' ? t.reviews.helpfulYes : t.reviews.helpfulNo} :{' '}
        </span>
        {count}
      </button>
    )
  }

  return (
    <li className="border-t py-6 lg:py-7">
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span className="sr-only">{t.reviews.stars(review.rating)}</span>
        <RatingStars className="text-base" rating={review.rating} />
        <time dateTime={review.isoDate}>{review.date}</time>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-medium">{review.author}</span>
        {review.verified ? (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <BadgeCheck aria-hidden className="size-4.5" strokeWidth={1.5} />
            {t.reviews.verified}
          </span>
        ) : null}
      </p>
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed break-words lg:text-base">
        {review.text}
      </p>
      {review.photos.length ? (
        <ul className="mt-4 flex flex-wrap gap-2">
          {review.photos.map((photo, index) => (
            <li key={photo.url}>
              <PhotoDialog
                alt={t.reviews.photo(review.author)}
                label={t.reviews.openPhoto(review.author, index + 1)}
                photo={photo}
              >
                <Image
                  alt=""
                  className="size-20 object-cover lg:size-24"
                  height={96}
                  quality={90}
                  src={photo.url}
                  width={96}
                />
              </PhotoDialog>
            </li>
          ))}
        </ul>
      ) : null}
      <div
        aria-label={t.reviews.helpful}
        className="mt-2 -mb-3 flex items-center text-sm text-muted-foreground"
        role="group"
      >
        <span aria-hidden className="me-1">
          {t.reviews.helpful}
        </span>
        {voteButton('up', votes.helpful)}
        {voteButton('down', votes.notHelpful)}
      </div>
    </li>
  )
}
