'use server'

import configPromise from '@payload-config'
import { getPayload } from 'payload'

import { subscribe } from '@/lib/subscribe'

export type NewsletterState = { email?: string; status: 'error' | 'idle' | 'invalid' | 'ok' }

export const subscribeAction = async (
  _previous: NewsletterState,
  form: FormData,
): Promise<NewsletterState> => {
  // People never see this field; robots fill it in.
  if (form.get('website')) return { status: 'ok' }

  const email = String(form.get('email') ?? '')
  const payload = await getPayload({ config: configPromise })
  try {
    return { email, status: await subscribe(payload, email) }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Newsletter sign-up failed' })
    return { email, status: 'error' }
  }
}
