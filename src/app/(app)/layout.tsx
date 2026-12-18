import type { Metadata } from 'next'

import { Figtree, Prata } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { t } from '@/i18n'
import { getStore } from '@/lib/navigation'
import { Providers } from '@/providers'

import './globals.css'

// Every page shows the menu and footer from the database, so pages are made when they are visited.
// The site can then be built without a database, as it is on the server.
export const dynamic = 'force-dynamic'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })
const prata = Prata({ subsets: ['latin'], variable: '--font-prata', weight: '400' })

export const generateMetadata = async (): Promise<Metadata> => {
  const { name, icon } = await getStore()

  return { icons: icon ? { apple: icon, icon } : undefined, title: name }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${figtree.variable} ${prata.variable}`} dir="ltr" lang="fr">
      <body>
        <Providers>
          <a
            className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-4"
            href="#contenu"
          >
            {t.common.skipToContent}
          </a>
          <AdminBar />
          <LivePreviewListener />
          <Header />
          <main id="contenu" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
