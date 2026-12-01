export interface NOTIFICATION {
  id: number
  uniqueId: string
  title: string
  description: string
}

export const NOTIFICATIONS: NOTIFICATION[] = [
  {
    id: 1,
    uniqueId: 'version',
    title: 'Product news',
    description: 'Hear about new Deshop features and release notes.',
  },
  {
    id: 2,
    uniqueId: 'account',
    title: 'Account & security',
    description: 'Get alerts when your profile or security settings change.',
  },
  {
    id: 3,
    uniqueId: 'product',
    title: 'Store & reviews',
    description: 'Reviews on your products and other store activity that needs attention.',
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
  {
    id: 6,
    uniqueId: 'daily',
    title: 'Daily digest',
    description: 'A short daily summary of your store activity (when available).',
  },
  {
    id: 7,
    uniqueId: 'server',
    title: 'Maintenance',
    description: 'Planned downtime or important platform notices.',
  },
]
