import type { Delivery } from '@/payload-types'

/** Delivery prices from the admin, in the shape shared by the server and the cart. */
export type DeliverySettings = { fee: number; freeFrom: null | number }

export const toDeliverySettings = ({ fee, freeFrom }: Partial<Delivery>): DeliverySettings => ({
  fee: fee ?? 0,
  freeFrom: freeFrom || null,
})

/** Fee in centimes for a cart of this amount. */
export const getDeliveryFee = ({ fee, freeFrom }: DeliverySettings, subtotal: number): number =>
  freeFrom && subtotal >= freeFrom ? 0 : fee
