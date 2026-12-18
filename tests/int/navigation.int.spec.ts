import { beforeEach, describe, expect, it, vi } from 'vitest'

import { navigationTag, revalidateNavigation } from '@/hooks/revalidateNavigation'

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag }))

describe('menu refresh', () => {
  beforeEach(() => revalidateTag.mockClear())

  it('is skipped for a new draft, which the admin creates while rendering', () => {
    revalidateNavigation({ context: {}, doc: { _status: 'draft' }, operation: 'create' })
    expect(revalidateTag).not.toHaveBeenCalled()
  })

  it.each([
    ['a page created as published', { _status: 'published' }, 'create'],
    ['an unpublished page', { _status: 'draft' }, 'update'],
    ['a new category, which has no drafts', { title: 'Corps' }, 'create'],
    ['a deleted page', { _status: 'published' }, undefined],
  ] as const)('runs for %s', (_, doc, operation) => {
    revalidateNavigation({ context: {}, doc, operation })
    expect(revalidateTag).toHaveBeenCalledWith(navigationTag, { expire: 0 })
  })
})
