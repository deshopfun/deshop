export interface NOTIFICATION {
  id: number
  uniqueId: string
  title: string
  description: string
}

/**
 * Must stay 1:1 with deshopserver notification types that are actually emitted.
 * IDs match backend NOTIFICATION_TYPE_* values.
 */
export const NOTIFICATIONS: NOTIFICATION[] = [
  {
    id: 2,
    uniqueId: 'account',
    title: 'Account & security',
    description: 'Sign-ins and profile or security changes on your account.',
  },
  {
    id: 3,
    uniqueId: 'product',
    title: 'Products & following',
    description:
      'Reviews on your listings; channel broadcasts when a listing goes active (Telegram / Discord / webhook); plus alerts when sellers you follow publish.',
  },
  {
    id: 4,
    uniqueId: 'payment',
    title: 'Payments',
    description: 'When a buyer starts paying, or payment status changes on your orders.',
  },
  {
    id: 5,
    uniqueId: 'order',
    title: 'Orders',
    description: 'New orders, confirmations, completions, cancellations, and refunds.',
  },
]
