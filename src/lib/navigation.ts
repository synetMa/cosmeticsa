import configPromise from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import type { Media } from '@/payload-types'

import { navigationTag } from '@/hooks/revalidateNavigation'

import { type CMSLinkData, getLinkHref } from './links'
import { getDocumentPath } from './paths'

export type NavLink = {
  href: string
  id: string
  label: string
  /** A category inside another one, indented in the menus. */
  nested?: boolean
  newTab?: boolean
}
export type NavItem = { children: NavLink[] } & NavLink
export type LogoImage = { height: number; url: string; width: number }

const toNavLink = (id: string, link: CMSLinkData): NavLink[] => {
  const href = getLinkHref(link)
  return href && link.label ? [{ id, href, label: link.label, newTab: Boolean(link.newTab) }] : []
}

const toLogo = (media?: Media | null | number): LogoImage | null =>
  media && typeof media === 'object' && media.url && media.width && media.height
    ? { height: media.height, url: media.url, width: media.width }
    : null

const tagsOf = (...globals: string[]) => [navigationTag, ...globals.map((slug) => `global_${slug}`)]

export const getStore = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const { name, deliveryNote, icon, logo, logoLight } = await payload.findGlobal({
      slug: 'store',
      depth: 1,
    })

    return {
      name,
      deliveryNote,
      icon: typeof icon === 'object' ? icon?.url : undefined,
      logo: toLogo(logo),
      logoLight: toLogo(logoLight),
    }
  },
  ['store'],
  { tags: tagsOf('store') },
)

/** Header menu with its submenus filled in. Categories and brands need no manual upkeep. */
export const getHeaderMenu = unstable_cache(
  async (): Promise<NavItem[]> => {
    const payload = await getPayload({ config: configPromise })
    const options = { limit: 200, overrideAccess: false, pagination: false } as const

    const [header, categories, brands] = await Promise.all([
      payload.findGlobal({ slug: 'header', depth: 1 }),
      payload.find({
        ...options,
        collection: 'categories',
        depth: 0,
        select: { parent: true, slug: true, title: true },
        sort: '_order',
      }),
      payload.find({
        ...options,
        collection: 'brands',
        depth: 0,
        select: { slug: true, title: true },
        sort: 'title',
      }),
    ])

    const listCategories = (parent: null | number, level = 0): NavLink[] =>
      categories.docs
        .filter((category) => (category.parent ?? null) === parent)
        .flatMap(({ id, slug, title }) => [
          {
            id: String(id),
            href: getDocumentPath('categories', slug),
            label: title,
            nested: level > 0,
          },
          ...listCategories(id, level + 1),
        ])

    const submenus = {
      brands: brands.docs.map(({ id, slug, title }) => ({
        id: String(id),
        href: getDocumentPath('brands', slug),
        label: title,
      })),
      categories: listCategories(null),
    }

    return (header.navItems ?? []).flatMap(({ id, children, link, submenu }, index) =>
      toNavLink(id ?? String(index), link).map((item) => ({
        ...item,
        children:
          submenu === 'custom'
            ? (children ?? []).flatMap((child, position) =>
                toNavLink(child.id ?? String(position), child.link),
              )
            : submenu === 'none'
              ? []
              : submenus[submenu],
      })),
    )
  },
  ['header-menu'],
  { tags: tagsOf('header') },
)

export const getFooter = unstable_cache(
  async () => {
    const payload = await getPayload({ config: configPromise })
    const [footer, social] = await Promise.all([
      payload.findGlobal({ slug: 'footer', depth: 1 }),
      payload.findGlobal({ slug: 'social', depth: 0 }),
    ])

    return {
      columns: (footer.columns ?? []).map(({ id, links, title }, index) => ({
        id: id ?? String(index),
        links: (links ?? []).flatMap((item, position) =>
          toNavLink(item.id ?? String(position), item.link),
        ),
        title,
      })),
      legalText: footer.legalText,
      profiles: (social.profiles ?? []).map(({ platform, url }) => ({ platform, url })),
    }
  },
  ['footer'],
  { tags: tagsOf('footer', 'social') },
)
