import type { Access } from 'payload'

/**
 * Anyone can create a customer account, but only after the owner has made the first account in
 * /admin. The first account becomes admin, so a visitor must never be the one creating it.
 */
export const signUpOnceOpen: Access = async ({ req }) =>
  (await req.payload.count({ collection: 'users', req })).totalDocs > 0
