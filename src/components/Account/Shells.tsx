import React from 'react'

import { AccountNav } from './AccountNav'

const titleClass = 'text-[2.125rem] leading-tight text-primary lg:text-5xl'

/** Page of a signed-in customer: menu on the side, content next to it. */
export const AccountShell: React.FC<{ children: React.ReactNode; title: string }> = ({
  children,
  title,
}) => (
  <div className="container py-10 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16 lg:py-16">
    <AccountNav />
    <div className="min-w-0">
      <h1 className={`mb-8 lg:mb-12 ${titleClass}`}>{title}</h1>
      {children}
    </div>
  </div>
)

/** Narrow page for signing in, signing up and passwords. */
export const SignInShell: React.FC<{
  children: React.ReactNode
  text?: string
  title: string
}> = ({ children, text, title }) => (
  <div className="container py-12 lg:py-20">
    <div className="mx-auto max-w-lg">
      <h1 className={titleClass}>{title}</h1>
      {text ? <p className="mt-4 mb-8 text-muted-foreground">{text}</p> : <div className="mb-8" />}
      {children}
    </div>
  </div>
)
