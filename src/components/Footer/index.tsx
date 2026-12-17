import Link from 'next/link'
import React from 'react'

import { socialNetworks } from '@/components/icons/social'
import { StoreLogo } from '@/components/StoreLogo'
import { t } from '@/i18n'
import { getFooter, getStore } from '@/lib/navigation'

export async function Footer() {
  const [store, { columns, legalText, profiles }] = await Promise.all([getStore(), getFooter()])

  return (
    <footer className="mt-auto bg-primary text-primary-foreground [--ring:#ffffff]">
      <div className="container flex flex-col gap-12 py-12 lg:flex-row lg:justify-between lg:py-20">
        <div className="flex flex-col gap-5">
          <StoreLogo
            className="text-[2rem] lg:text-[2.5rem]"
            logo={store.logoLight}
            name={store.name}
          />

          {profiles.length ? (
            <ul className="flex flex-wrap gap-2.5">
              {profiles.map(({ platform, url }) => {
                const { name, Icon } = socialNetworks[platform]
                return (
                  <li key={url}>
                    <a
                      aria-label={name}
                      className="flex size-11 items-center justify-center rounded-full border border-white/40 transition-colors hover:bg-white hover:text-primary"
                      href={url}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <Icon className="size-4.5" />
                    </a>
                  </li>
                )
              })}
            </ul>
          ) : null}
        </div>

        {columns.length ? (
          <nav
            aria-label={t.footer.navigation}
            className="grid grid-cols-2 gap-x-6 gap-y-10 lg:flex lg:gap-24"
          >
            {columns.map(({ id, links, title }) => (
              <div key={id}>
                <h2 className="mb-4 font-sans text-sm uppercase tracking-label text-white/65">
                  {title}
                </h2>
                <ul className="text-sm uppercase tracking-label">
                  {links.map((link) => (
                    <li key={link.id}>
                      <Link
                        className="inline-block py-2 underline-offset-4 hover:underline"
                        href={link.href}
                        {...(link.newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {})}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="container">
        <p className="border-t border-white/20 py-6 text-sm text-white/75">
          © {new Date().getFullYear()} {store.name}. {legalText}
        </p>
      </div>
    </footer>
  )
}
