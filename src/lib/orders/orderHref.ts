/** Address of an order. The token lets a customer without account open it. */
export const getOrderHref = ({ id, accessToken }: { accessToken?: null | string; id: number }) =>
  `/orders/${id}${accessToken ? `?token=${accessToken}` : ''}`
