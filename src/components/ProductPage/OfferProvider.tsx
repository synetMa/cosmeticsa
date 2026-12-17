'use client'

import React, { createContext, use, useCallback, useMemo, useState } from 'react'

import { getInitialOffer, type Offer, pickOffer } from '@/lib/product/offers'

type OfferContext = { offer?: Offer; offers: Offer[]; selectOption: (optionID: number) => void }

const Context = createContext<OfferContext>({ offers: [], selectOption: () => {} })

export const useOffer = () => use(Context)

type Props = { children: React.ReactNode; initialKey?: string; offers: Offer[] }

/** The chosen size, shared by the photos and the price. It is also kept in the address. */
export const OfferProvider: React.FC<Props> = ({ children, initialKey, offers }) => {
  const [key, setKey] = useState(() => getInitialOffer(offers, initialKey)?.key)
  // Looked up again on each render, so a live preview shows new prices at once.
  const offer = getInitialOffer(offers, key)

  const selectOption = useCallback(
    (optionID: number) => {
      const next = pickOffer(offers, offer, optionID)
      if (!next) return
      setKey(next.key)
      const url = new URL(window.location.href)
      url.searchParams.set('format', next.key)
      window.history.replaceState(null, '', url)
    },
    [offer, offers],
  )

  const value = useMemo(() => ({ offer, offers, selectOption }), [offer, offers, selectOption])

  return <Context value={value}>{children}</Context>
}
