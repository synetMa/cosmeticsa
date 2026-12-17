import type { PayloadRequest } from 'payload'

/** True when the customer has a completed order containing the product. */
export const hasBoughtProduct = async (
  customerID: number | string,
  productID: number | string,
  req: PayloadRequest,
): Promise<boolean> => {
  const { totalDocs } = await req.payload.count({
    collection: 'orders',
    req,
    where: {
      and: [
        { customer: { equals: customerID } },
        { status: { equals: 'completed' } },
        { 'items.product': { equals: productID } },
      ],
    },
  })

  return totalDocs > 0
}
