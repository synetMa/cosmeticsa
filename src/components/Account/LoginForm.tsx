'use client'

import { useEcommerce } from '@payloadcms/plugin-ecommerce/client/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React from 'react'

import { Field } from '@/components/forms/Field'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { useAuth } from '@/providers/Auth'

import { createAccountAction } from './actions'
import { FormMessage } from './FormMessage'
import { textOf, useAccountForm } from './useAccountForm'

type Props = {
  /** Asks for a name and creates the account first. */
  isNew?: boolean
  /** Page to open afterwards. Already checked by the server. */
  redirectTo: string
}

export const LoginForm: React.FC<Props> = ({ isNew = false, redirectTo }) => {
  const router = useRouter()
  const { login } = useAuth()
  const { onLogin } = useEcommerce()

  const signIn = async (form: FormData) => {
    const isIn = await login(textOf(form, 'email'), textOf(form, 'password'))
    if (!isIn) return { status: 'wrong' } as const
    // Brings the visitor's cart into the account.
    await onLogin().catch(() => {})
    router.push(redirectTo)
    router.refresh()
    return { status: 'ok' } as const
  }

  const { errorOf, isDone, isPending, message, onSubmit } = useAccountForm(
    async (form) => {
      if (!isNew) return signIn(form)
      const created = await createAccountAction({
        name: textOf(form, 'name'),
        email: textOf(form, 'email'),
        password: textOf(form, 'password'),
      })
      return created.status === 'ok' ? signIn(form) : created
    },
    { messages: { wrong: t.account.loginError } },
  )

  return (
    <form className="flex flex-col gap-6" onSubmit={onSubmit}>
      {isNew ? (
        <Field
          autoComplete="name"
          error={errorOf('name')}
          label={t.account.name}
          maxLength={100}
          name="name"
          required
        />
      ) : null}
      <Field
        autoComplete="email"
        error={errorOf('email')}
        label={t.account.email}
        maxLength={254}
        name="email"
        required
        type="email"
      />
      <div>
        <Field
          autoComplete={isNew ? 'new-password' : 'current-password'}
          error={errorOf('password')}
          help={isNew ? t.account.passwordHelp : undefined}
          label={t.account.password}
          minLength={isNew ? 8 : undefined}
          name="password"
          required
          type="password"
        />
        {!isNew ? (
          <Link
            className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4"
            href="/forgot-password"
          >
            {t.account.forgot}
          </Link>
        ) : null}
      </div>
      <FormMessage isDone={isDone} message={message} />
      <Button disabled={isPending || isDone} size="lg" type="submit">
        {isNew ? t.account.create : t.account.login}
      </Button>
    </form>
  )
}
