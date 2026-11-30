import { useId } from 'react'
import { cn } from '@/lib/utils'

type Props = {
  className?: string
  title?: string
}

/** Vector mark for Deshop — D + decentralized node accent. */
export function DeshopMark({ className, title }: Props) {
  const gradId = useId()
  const labeled = Boolean(title)

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={cn('shrink-0', className)}
      aria-hidden={labeled ? undefined : true}
      role={labeled ? 'img' : undefined}
    >
      {labeled ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={gradId} x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0284C7" />
          <stop offset="1" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradId})`} />
      <path
        d="M18 16h14c9.389 0 17 7.163 17 16s-7.611 16-17 16H18V16z"
        fill="none"
        stroke="white"
        strokeWidth="5.5"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="4.5" fill="white" fillOpacity="0.95" />
      <circle cx="52" cy="32" r="3.2" fill="white" fillOpacity="0.75" />
      <path
        d="M46 18l6 14"
        stroke="white"
        strokeOpacity="0.7"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
