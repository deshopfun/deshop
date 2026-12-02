import { Clock, CheckCircle2, HelpCircle, XCircle, type LucideIcon } from 'lucide-react'

export type TransactionStatusStyle = {
  label: string
  className: string
  iconBg: string
  icon: LucideIcon
}

const failedStyle: TransactionStatusStyle = {
  label: 'Failed',
  className:
    'bg-red-100 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30',
  iconBg: 'bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-300',
  icon: XCircle,
}

const statusConfig: Record<string, TransactionStatusStyle> = {
  success: {
    label: 'Success',
    className:
      'bg-green-100 text-green-700 border-green-200 dark:bg-green-500/15 dark:text-green-300 dark:border-green-500/30',
    iconBg: 'bg-green-50 text-green-500 dark:bg-green-500/15 dark:text-green-300',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Pending',
    className:
      'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    iconBg: 'bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-300',
    icon: Clock,
  },
  failed: failedStyle,
  // API / payment flows may emit these aliases
  failure: failedStyle,
  error: failedStyle,
}

/** Unknown statuses still render safely. */
export function getTransactionStatus(status: string): TransactionStatusStyle {
  return (
    statusConfig[status] ?? {
      label: status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown',
      className:
        'bg-muted text-muted-foreground border-border dark:bg-muted/60',
      iconBg: 'bg-muted text-muted-foreground',
      icon: HelpCircle,
    }
  )
}
