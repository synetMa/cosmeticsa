import type { Payload } from 'payload'

import type { Order } from '@/payload-types'

import { t } from '@/i18n'
import { formatPhone } from '@/lib/phone'
import { formatPrice } from '@/lib/price'
import { canSendEmail, escapeHtml } from '@/utilities/email'
import { getServerSideURL } from '@/utilities/getURL'

import { getOrderHref } from './orderHref'

const describeItems = (order: Order) =>
  `<ul>${(order.items ?? [])
    .map(
      ({ quantity, size, title, unitPrice }) =>
        `<li>${quantity} × ${escapeHtml([title, size].filter(Boolean).join(', '))} : ${formatPrice(
          (unitPrice ?? 0) * quantity,
        )}</li>`,
    )
    .join('')}</ul><p>${t.order.delivery} : ${
    order.deliveryFee ? formatPrice(order.deliveryFee) : t.cart.free
  }<br>${t.cart.total} : <strong>${formatPrice(order.amount ?? 0)}</strong></p>`

const describeCustomer = (order: Order) =>
  `<p>${escapeHtml(order.customerName)}<br>${formatPhone(order.customerPhone)}<br>${escapeHtml(
    order.shippingAddress?.addressLine1 ?? '',
  ).replace(/\n/g, '<br>')}</p>`

/** Tells the customer (if they gave an address) and the store. Never blocks the order. */
export const sendOrderEmails = async (payload: Payload, order: Order): Promise<void> => {
  if (!canSendEmail()) return
  const { notificationEmail } = await payload.findGlobal({ slug: 'delivery', depth: 0 })
  const url = getServerSideURL()
  const body = describeItems(order) + describeCustomer(order)

  const emails = [
    order.customerEmail && {
      html: `<p>${t.emails.order.intro}</p>${body}<p><a href="${url}${getOrderHref(order)}">${
        t.emails.order.view
      }</a></p>`,
      subject: t.emails.order.subject(order.id),
      to: order.customerEmail,
    },
    notificationEmail && {
      html: `${body}<p><a href="${url}/admin/collections/orders/${order.id}">${
        t.emails.newOrder.view
      }</a></p>`,
      subject: t.emails.newOrder.subject(order.id),
      to: notificationEmail,
    },
  ]
  for (const email of emails) {
    if (!email) continue
    try {
      await payload.sendEmail(email)
    } catch (error) {
      payload.logger.error({ err: error, msg: `Email for order ${order.id} not sent` })
    }
  }
}
