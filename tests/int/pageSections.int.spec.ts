import { describe, expect, it } from 'vitest'

import { isFullWidth } from '@/blocks/isFullWidth'
import { frenchSpaces } from '@/lib/frenchSpaces'

describe('page sections', () => {
  it('keeps French punctuation on the same line as its word', () => {
    expect(frenchSpaces('Une question ? « toucher »')).toBe(
      'Une question\u00a0? «\u00a0toucher\u00a0»',
    )
    expect(frenchSpaces('Sans ponctuation, 9h-18h.')).toBe('Sans ponctuation, 9h-18h.')
  })

  it('knows which sections fill the screen', () => {
    expect(isFullWidth({ blockType: 'orderSteps' } as never)).toBe(true)
    expect(isFullWidth({ blockType: 'content' } as never)).toBe(false)
    expect(isFullWidth(undefined)).toBe(false)
  })
})
