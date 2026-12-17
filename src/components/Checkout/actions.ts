'use server'

import { after } from 'next/server'

import type { CustomerField } from '@/lib/orders/customerDetails'

import { sendOrderEmails } from '@/lib/orders/orderEmails'
import { getOrderHref } from '@/lib/orders/orderHref'
import { placeOrder } from '@/lib/orders/placeOrder'
import { getSession } from '@/lib/session'

export type CheckoutResult =
  | { href: string; status: 'ok' }
  | { invalid: CustomerField[]; status: 'invalid' }
  | { status: 'changed' | 'empty' | 'error' | 'tooMany' | 'unavailable' }

export const placeOrderAction = async (input: {
  cartID: number
  details: unknown
  expectedTotal: number
  secret: null | string
}): Promise<CheckoutResult> => {
  const { payload, user } = await getSession()

  try {
    const result = await placeOrder(payload, user, input ?? {})
    if (result.status !== 'ok') return result

    const { isNew, order } = result
    if (isNew) after(() => sendOrderEmails(payload, order))
    return { href: getOrderHref(order), status: 'ok' }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Order not saved' })
    return { status: 'error' }
  }
}
