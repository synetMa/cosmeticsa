import { Facebook, Instagram, Linkedin, type LucideProps, Youtube } from 'lucide-react'
import React from 'react'

import type { Social } from '@/payload-types'

type Platform = NonNullable<Social['profiles']>[number]['platform']

const solid = (path: string) => {
  const SocialIcon: React.FC<LucideProps> = ({ className }) => (
    <svg aria-hidden className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d={path} />
    </svg>
  )
  return SocialIcon
}

export const socialNetworks: Record<Platform, { Icon: React.FC<LucideProps>; name: string }> = {
  facebook: { name: 'Facebook', Icon: Facebook },
  instagram: { name: 'Instagram', Icon: Instagram },
  linkedin: { name: 'LinkedIn', Icon: Linkedin },
  tiktok: {
    name: 'TikTok',
    Icon: solid(
      'M16.6 2h-3.4v13.7a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.4a6.4 6.4 0 1 0 5.4 6.3V8.8a8 8 0 0 0 4.4 1.4V6.8A4.5 4.5 0 0 1 16.600 2z',
    ),
  },
  whatsapp: {
    name: 'WhatsApp',
    Icon: solid(
      'M12 2a10 10 0 0 0-8.600 15.100L2 22l5-1.300A10 10 0 1 0 12 2zm0 18.200c-1.500 0-2.900-.4-4.100-1.100l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1 1 12 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 0 1-3.300-2.900c-.3-.4.300-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.7.700-1 1.600-1 2.500.1 1.100.5 2.100 1.200 3a11 11 0 0 0 4.200 3.700c1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.1-1.200 0-.1-.2-.2-.4-.3z',
    ),
  },
  x: {
    name: 'X',
    Icon: solid(
      'M18.200 2.500h3.300l-7.200 8.200 8.500 11.300h-6.700l-5.200-6.900L4.900 22H1.600l7.700-8.800L1.200 2.500H8l4.700 6.300 5.500-6.300zm-1.200 17.500h1.800L7 4.300H5L17 20z',
    ),
  },
  youtube: { name: 'YouTube', Icon: Youtube },
}
