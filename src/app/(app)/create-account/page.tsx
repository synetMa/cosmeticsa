import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getSafeRedirect } from 'payload/shared'
import React from 'react'

import { LoginForm } from '@/components/Account/LoginForm'
import { SignInShell } from '@/components/Account/Shells'
import { t } from '@/i18n'
import { privatePage } from '@/lib/pageMetadata'
import { getSession } from '@/lib/session'

type Props = { searchParams: Promise<{ redirect?: string | string[] }> }

export const generateMetadata = privatePage(t.account.create)

export default async function Page({ searchParams }: Props) {
  const [{ redirect: wanted }, { user }] = await Promise.all([searchParams, getSession()])
  // Only pages of this site: an outside link cannot send customers elsewhere after sign-in.
  const redirectTo = getSafeRedirect({
    fallbackTo: '/account',
    redirectTo: typeof wanted === 'string' ? wanted : '',
  })
  if (user) redirect(redirectTo)

  return (
    <SignInShell text={t.account.createIntro} title={t.account.create}>
      <LoginForm isNew redirectTo={redirectTo} />
      <p className="mt-8 border-t pt-6">
        {t.account.haveAccount}{' '}
        <Link
          className="underline underline-offset-4"
          href={`/login?redirect=${encodeURIComponent(redirectTo)}`}
        >
          {t.account.login}
        </Link>
      </p>
    </SignInShell>
  )
}
