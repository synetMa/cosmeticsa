import type { Payload } from 'payload'

import React from 'react'

import type { Home } from '@/payload-types'

import { Faq } from '@/components/Faq'

import { Banner } from './sections/Banner'
import { Benefits } from './sections/Benefits'
import { Brands } from './sections/Brands'
import { Categories } from './sections/Categories'
import { Concerns } from './sections/Concerns'
import { Products } from './sections/Products'
import { StoreReviews } from './sections/StoreReviews'

type Section = NonNullable<Home['sections']>[number]

const renderSection = (section: Section, payload: Payload) => {
  switch (section.blockType) {
    case 'homeBanner':
      return <Banner section={section} />
    case 'homeBenefits':
      return <Benefits section={section} />
    case 'homeBrands':
      return <Brands payload={payload} section={section} />
    case 'homeCategories':
      return <Categories payload={payload} section={section} />
    case 'homeConcerns':
      return <Concerns section={section} />
    case 'homeFaq':
      return <Faq payload={payload} title={section.title} />
    case 'homeProducts':
      return <Products payload={payload} section={section} />
    case 'homeReviews':
      return <StoreReviews payload={payload} section={section} />
  }
}

/** Sections of the home page, in the order chosen in the admin. */
export const Sections: React.FC<{ payload: Payload; sections: Home['sections'] }> = ({
  payload,
  sections,
}) =>
  (sections ?? []).map((section, index) => (
    <React.Fragment key={section.id ?? index}>{renderSection(section, payload)}</React.Fragment>
  ))
