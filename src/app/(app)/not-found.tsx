import Link from 'next/link'
import React from 'react'

import { Button } from '@/components/ui/button'
import { t } from '@/i18n'

export default function NotFound() {
  return (
    <div className="container flex flex-col items-center gap-6 py-24 text-center lg:py-36">
      <h1 className="text-4xl text-primary lg:text-5xl">{t.errors.notFound}</h1>
      <p className="text-muted-foreground">{t.errors.notFoundText}</p>
      <Button asChild>
        <Link href="/">{t.errors.back}</Link>
      </Button>
    </div>
  )
}
