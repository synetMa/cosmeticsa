import React from 'react'

import { ForgotPasswordForm } from '@/components/Account/PasswordForms'
import { SignInShell } from '@/components/Account/Shells'
import { t } from '@/i18n'
import { privatePage } from '@/lib/pageMetadata'
import { canSendEmail } from '@/utilities/email'

// The mail server is set on the server after the site is built.
export const dynamic = 'force-dynamic'
export const generateMetadata = privatePage(t.account.forgotTitle)

export default function ForgotPasswordPage() {
  return canSendEmail() ? (
    <SignInShell text={t.account.forgotIntro} title={t.account.forgotTitle}>
      <ForgotPasswordForm />
    </SignInShell>
  ) : (
    <SignInShell title={t.account.forgotTitle}>
      <p>{t.account.forgotUnavailable}</p>
    </SignInShell>
  )
}
