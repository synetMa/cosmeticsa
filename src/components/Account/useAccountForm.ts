'use client'

import { useState, useTransition } from 'react'

import { t } from '@/i18n'

import type { AccountResult } from './actions'

type Status = AccountResult['status']

/** Sends a form to a server action and keeps its errors. */
export const useAccountForm = (
  action: (form: FormData) => Promise<AccountResult>,
  {
    messages = {},
    onSuccess,
  }: {
    messages?: Partial<Record<Status, string>>
    onSuccess?: (form: FormData, element: HTMLFormElement) => Promise<void> | void
  } = {},
) => {
  const [result, setResult] = useState<AccountResult | null>(null)
  const [isPending, startTransition] = useTransition()

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    setResult(null)
    startTransition(async () => {
      const next = await action(form).catch(() => ({ status: 'error' }) as const)
      if (next.status === 'ok') await onSuccess?.(form, element)
      setResult(next)
      if (next.status === 'invalid') {
        ;(element.elements.namedItem(next.invalid[0]) as HTMLElement | null)?.focus()
      }
    })
  }

  const fallback: Partial<Record<Status, string>> = {
    error: t.account.error,
    exists: t.account.alreadyRegistered,
    login: t.account.error,
    notOpen: t.account.notOpen,
  }

  return {
    errorOf: (field: keyof typeof t.account.invalid) =>
      result?.status === 'invalid' && result.invalid.includes(field)
        ? t.account.invalid[field]
        : null,
    isDone: result?.status === 'ok',
    isPending,
    message: result ? (messages[result.status] ?? fallback[result.status] ?? null) : null,
    onSubmit,
  }
}

export const textOf = (form: FormData, name: string): string => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}
