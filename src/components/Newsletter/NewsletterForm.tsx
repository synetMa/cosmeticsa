'use client'

import React, { useActionState, useId } from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

import { type NewsletterState, subscribeAction } from './actions'

type Props = { buttonLabel?: null | string; placeholder?: null | string }

const initialState: NewsletterState = { status: 'idle' }

export const NewsletterForm: React.FC<Props> = ({ buttonLabel, placeholder }) => {
  const [{ email, status }, action, isPending] = useActionState(subscribeAction, initialState)
  const messageId = useId()
  const failed = status === 'invalid' || status === 'error'

  return (
    <form action={action} className="w-full max-w-xl" noValidate>
      {status === 'ok' ? null : (
        <>
          <div className="flex items-center rounded-full border border-white/80 ps-6 pe-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-white">
            <input
              aria-describedby={failed ? messageId : undefined}
              aria-invalid={status === 'invalid'}
              aria-label={t.newsletter.label}
              autoComplete="email"
              className="h-13 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-white/80"
              defaultValue={email}
              key={email}
              maxLength={254}
              name="email"
              placeholder={placeholder || t.newsletter.label}
              type="email"
            />
            <Button
              className="bg-white px-5 text-primary hover:bg-highlight"
              disabled={isPending}
              type="submit"
            >
              {buttonLabel || t.newsletter.submit}
            </Button>
          </div>
          <input
            aria-hidden
            autoComplete="off"
            className="hidden"
            name="website"
            tabIndex={-1}
            type="text"
          />
        </>
      )}
      <p className="mt-3 text-base" id={messageId} role="status">
        {status === 'ok'
          ? t.newsletter.success
          : status === 'invalid'
            ? t.newsletter.invalid
            : status === 'error'
              ? t.newsletter.error
              : null}
      </p>
    </form>
  )
}
