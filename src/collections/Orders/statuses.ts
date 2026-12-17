import { label } from '@/lib/label'

/** Life of a cash on delivery order. "completed" means delivered and paid. */
export const orderStatuses = [
  { label: label('À confirmer', 'To confirm'), value: 'processing' },
  { label: label('Confirmée', 'Confirmed'), value: 'confirmed' },
  { label: label('Expédiée', 'Shipped'), value: 'shipped' },
  { label: label('Livrée et payée', 'Delivered and paid'), value: 'completed' },
  { label: label('Annulée', 'Cancelled'), value: 'cancelled' },
  { label: label('Retournée', 'Returned'), value: 'refunded' },
] as const
