/** Sizes of a product, as the product page uses them. Safe in the browser. */

export type Offer = {
  compareAt: null | number
  discountPercent: number
  /** Word in the address, such as "200-ml". Empty for a product without sizes. */
  key: string
  optionIDs: number[]
  price: number
  stock: number
  /** null for a product without sizes. */
  variantID: null | number
}

export type OptionGroup = { id: number; label: string; options: { id: number; label: string }[] }

/** The size in the address, or else the first one in stock. */
export const getInitialOffer = (offers: Offer[], key?: null | string): Offer | undefined =>
  (key && offers.find((offer) => offer.key === key)) ||
  offers.find(({ stock }) => stock > 0) ||
  offers[0]

/**
 * The offer to show after choosing an option. With several kinds of options (size and shade),
 * it keeps as many of the other choices as it can, then prefers one in stock.
 */
export const pickOffer = (
  offers: Offer[],
  current: Offer | undefined,
  optionID: number,
): Offer | undefined => {
  const kept = (offer: Offer) =>
    offer.optionIDs.filter((id) => current?.optionIDs.includes(id)).length

  return offers
    .filter(({ optionIDs }) => optionIDs.includes(optionID))
    .sort((a, b) => kept(b) - kept(a) || Number(b.stock > 0) - Number(a.stock > 0))[0]
}
