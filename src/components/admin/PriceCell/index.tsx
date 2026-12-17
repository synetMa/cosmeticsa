import type { DefaultServerCellComponentProps } from 'payload'

import { priceToText } from '@/lib/price'

/** Price in the admin's lists: 5900 → "59,00 DH". */
export const PriceCell = ({ cellData }: DefaultServerCellComponentProps) =>
  typeof cellData === 'number' ? `${priceToText(cellData)} DH` : '—'
