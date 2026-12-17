'use client'

import { useRouter } from 'next/navigation'
import React from 'react'

import { Field } from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

import { saveProfileAction } from './actions'
import { FormMessage } from './FormMessage'
import { textOf, useAccountForm } from './useAccountForm'

export const ProfileForm: React.FC<{ email: string; name: string }> = ({ name, email }) => {
  const router = useRouter()
  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    (form) => saveProfileAction({ name: textOf(form, 'name'), email: textOf(form, 'email') }),
    { messages: { ok: t.account.saved }, onSuccess: () => router.refresh() },
  )

  return (
    <form className="flex max-w-xl flex-col gap-6" onSubmit={onSubmit}>
      <Field
        autoComplete="name"
        defaultValue={name}
        error={errorOf('name')}
        label={t.account.name}
        maxLength={100}
        name="name"
        required
      />
      <Field
        autoComplete="email"
        defaultValue={email}
        error={errorOf('email')}
        label={t.account.email}
        maxLength={254}
        name="email"
        required
        type="email"
      />
      <FormMessage isDone={isDone} message={message} />
      <Button className="self-start" disabled={isPending} size="lg" type="submit">
        {t.account.save}
      </Button>
    </form>
  )
}
