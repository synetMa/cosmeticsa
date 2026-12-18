// @vitest-environment node
import type { Payload } from 'payload'

import { getPayload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { findMorePosts, findPosts, getPost, postsPerPage } from '@/lib/blog/posts'
import config from '@/payload.config'

import { resetDatabase } from './resetDatabase'

let payload: Payload
const content = {
  root: {
    type: 'root',
    children: [
      { type: 'paragraph', children: [{ type: 'text', text: 'Bonjour', version: 1 }], version: 1 },
    ],
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
  },
}
const post = (title: string, data: object = {}) =>
  payload.create({
    collection: 'posts',
    data: { _status: 'published', content, title, ...data } as never,
  })

beforeAll(async () => {
  payload = await getPayload({ config })
  await resetDatabase(payload)
  for (let day = 1; day <= postsPerPage + 2; day++) {
    await post(`Article ${day}`, { publishedAt: new Date(Date.UTC(2026, 0, day)).toISOString() })
  }
  await post('Brouillon', { _status: 'draft' })
}, 120_000)

afterAll(() => payload?.destroy())

describe('blog', () => {
  it('lists published articles, newest first, page by page', async () => {
    const first = await findPosts(payload)
    const second = await findPosts(payload, 2)
    const titles = [...first.docs, ...second.docs].map(({ title }) => title)

    expect(first.docs).toHaveLength(postsPerPage)
    expect(first.totalPages).toBe(2)
    expect(titles).toEqual(
      Array.from({ length: postsPerPage + 2 }, (_, index) => `Article ${postsPerPage + 2 - index}`),
    )
  })

  it('shows a draft in the admin preview only', async () => {
    expect(await getPost({ payload, slug: 'brouillon' })).toBeNull()
    expect((await getPost({ draft: true, payload, slug: 'brouillon' }))?.title).toBe('Brouillon')
  })

  it('suggests the latest other articles', async () => {
    const current = (await getPost({ payload, slug: 'article-12' }))!
    const titles = (await findMorePosts(payload, current)).map(({ title }) => title)
    expect(titles).toEqual(['Article 11', 'Article 10', 'Article 9'])
  })
})
