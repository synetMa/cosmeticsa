'use client'

import Link from 'next/link'
import React from 'react'

import { Field } from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

import { changePasswordAction, forgotPasswordAction, resetPasswordAction } from './actions'
import { FormMessage } from './FormMessage'
import { textOf, useAccountForm } from './useAccountForm'

const NewPassword: React.FC<{ error: null | string }> = ({ error }) => (
  <Field
    autoComplete="new-password"
    error={error}
    help={t.account.passwordHelp}
    label={t.account.newPassword}
    minLength={8}
    name="password"
    required
    type="password"
  />
)

export const ChangePasswordForm: React.FC = () => {
  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    (form) =>
      changePasswordAction({
        current: textOf(form, 'current'),
        password: textOf(form, 'password'),
      }),
    {
      messages: { ok: t.account.passwordChanged, wrong: t.account.passwordWrong },
      onSuccess: (_form, element) => element.reset(),
    },
  )

  return (
    <form className="flex max-w-xl flex-col gap-6" onSubmit={onSubmit}>
      <Field
        autoComplete="current-password"
        label={t.account.currentPassword}
        name="current"
        required
        type="password"
      />
      <NewPassword error={errorOf('password')} />
      <FormMessage isDone={isDone} message={message} />
      <Button className="self-start" disabled={isPending} size="lg" type="submit" variant="outline">
        {t.account.passwordTitle}
      </Button>
    </form>
  )
}

export const ForgotPasswordForm: React.FC = () => {
  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    (form) => forgotPasswordAction(textOf(form, 'email')),
    { messages: { ok: t.account.forgotSent } },
  )

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      {isDone ? null : (
        <Field
          autoComplete="email"
          error={errorOf('email')}
          label={t.account.email}
          name="email"
          required
          type="email"
        />
      )}
      <FormMessage isDone={isDone} message={message} />
      {isDone ? null : (
        <Button disabled={isPending} size="lg" type="submit">
          {isPending ? t.account.sending : t.account.forgotSend}
        </Button>
      )}
    </form>
  )
}

export const ResetPasswordForm: React.FC<{ token: string }> = ({ token }) => {
  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    (form) => resetPasswordAction(token, textOf(form, 'password')),
    { messages: { ok: t.account.resetDone, wrong: t.account.resetExpired } },
  )

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      {isDone ? null : <NewPassword error={errorOf('password')} />}
      <FormMessage isDone={isDone} message={message} />
      {isDone ? (
        <Button asChild size="lg">
          <Link href="/login">{t.account.login}</Link>
        </Button>
      ) : (
        <Button disabled={isPending} size="lg" type="submit">
          {t.account.save}
        </Button>
      )}
    </form>
  )
}
