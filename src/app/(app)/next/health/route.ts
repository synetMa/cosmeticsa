import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

/** Tells the server that the site is up and can read its database. */
export async function GET(): Promise<Response> {
  try {
    const payload = await getPayload({ config: configPromise })
    await payload.count({ collection: 'products' })
    return new Response('ok')
  } catch {
    return new Response('unavailable', { status: 503 })
  }
}
