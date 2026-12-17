import {
  Banknote,
  CircleCheck,
  Droplet,
  FlaskConical,
  Gift,
  Heart,
  Leaf,
  type LucideIcon,
  Phone,
  Recycle,
  ShieldCheck,
  Stethoscope,
  Sun,
  Truck,
} from 'lucide-react'
import React from 'react'

import type { TrustIcon } from '@/payload-types'

const icons: Record<TrustIcon['icon'], LucideIcon> = {
  cash: Banknote,
  check: CircleCheck,
  doctor: Stethoscope,
  drop: Droplet,
  flask: FlaskConical,
  gift: Gift,
  heart: Heart,
  leaf: Leaf,
  phone: Phone,
  recycle: Recycle,
  shield: ShieldCheck,
  sun: Sun,
  truck: Truck,
}

/** Thin decorative icon, chosen in the admin. */
export const StoreIcon: React.FC<{ className?: string; icon: TrustIcon['icon'] }> = ({
  className,
  icon,
}) => {
  const Icon = icons[icon] ?? CircleCheck
  return <Icon aria-hidden className={className} strokeWidth={1.1} />
}
