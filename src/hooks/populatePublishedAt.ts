import type { CollectionBeforeChangeHook } from 'payload'

/** Dates a post when it is first published, unless a date was chosen. */
export const populatePublishedAt: CollectionBeforeChangeHook = ({ data }) =>
  data._status === 'published' && !data.publishedAt
    ? { ...data, publishedAt: new Date().toISOString() }
    : data
