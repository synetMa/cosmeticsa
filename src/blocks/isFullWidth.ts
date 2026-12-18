import type { Page } from '@/payload-types'

const fullWidthBlocks = ['contactDetails', 'orderSteps', 'pageOpening', 'photoText']

/** Sections as wide as the screen, with their own space above and below. */
export const isFullWidth = (block?: Page['layout'][0]): boolean =>
  Boolean(block && fullWidthBlocks.includes(block.blockType))
