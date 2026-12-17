import type { Payload } from 'payload'

const emailPattern = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/

/**
 * Adds an address to the newsletter. Signing up twice is a success too, so the form
 * never reveals who is already subscribed.
 */
export const subscribe = async (payload: Payload, input: unknown): Promise<'invalid' | 'ok'> => {
  const email = typeof input === 'string' ? input.trim().toLowerCase() : ''
  if (email.length > 254 || !emailPattern.test(email)) return 'invalid'

  const isSubscribed = async () =>
    (await payload.count({ collection: 'subscribers', where: { email: { equals: email } } }))
      .totalDocs > 0

  if (await isSubscribed()) return 'ok'

  try {
    await payload.create({ collection: 'subscribers', data: { email } })
  } catch (error) {
    // Two sign-ups at the same moment: the second one finds the address already saved.
    if (!(await isSubscribed())) throw error
  }
  return 'ok'
}
