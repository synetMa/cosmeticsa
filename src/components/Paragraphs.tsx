import React from 'react'

import { frenchSpaces } from '@/lib/frenchSpaces'

type Props = { className?: string; text?: null | string }

/** Plain text from the admin: an empty line starts a new paragraph. */
export const Paragraphs: React.FC<Props> = ({ className, text }) =>
  (text ?? '')
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.trim())
    .map((paragraph, index) => (
      <p className={className} key={index}>
        <span className="whitespace-pre-line">{frenchSpaces(paragraph.trim())}</span>
      </p>
    ))
