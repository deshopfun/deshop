import { useRouter } from 'next/router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { DeshopMark } from './DeshopMark'

interface SiteLogoProps {
  collapsed?: boolean
  className?: string
}

export function SiteLogo({ collapsed = false, className }: SiteLogoProps) {
  const router = useRouter()

  return (
    <Button
      variant="ghost"
      className={cn(
        'h-auto rounded-xl p-1.5 transition-all duration-200 hover:bg-sky-500/10',
        className
      )}
      onClick={() => {
        void router.push('/')
      }}
      aria-label="Deshop home"
    >
      <div className={cn('flex items-center', collapsed ? 'gap-0' : 'gap-2.5')}>
        <DeshopMark className="h-9 w-9 drop-shadow-sm" />

        {!collapsed && (
          <span className="select-none text-lg font-extrabold tracking-[0.04em] text-sky-500">
            DESHOP
          </span>
        )}
      </div>
    </Button>
  )
}
