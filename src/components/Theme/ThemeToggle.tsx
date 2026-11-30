import { Button } from '@/components/ui/button'
import { useUserPresistStore } from '@/lib'
import { cn } from '@/lib/utils'
import { applyDocumentTheme, type UserTheme } from '@/utils/theme'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'

const OPTIONS: { id: UserTheme; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'System', icon: Monitor },
]

type Props = {
  className?: string
}

/** Segmented Light / Dark / System control for settings pages. */
const ThemeToggle = ({ className }: Props) => {
  const { userTheme, setUserTheme } = useUserPresistStore(
    useShallow((state) => ({
      userTheme: state.userTheme as UserTheme,
      setUserTheme: state.setUserTheme,
    }))
  )

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={cn('flex rounded-xl overflow-hidden border border-border', className)}
    >
      {OPTIONS.map((option) => {
        const active = userTheme === option.id
        return (
          <Button
            key={option.id}
            type="button"
            variant="ghost"
            aria-pressed={active}
            className={cn(
              'h-10 flex-1 rounded-none gap-1.5 text-sm font-medium',
              active
                ? 'bg-sky-500 text-white hover:bg-sky-500 hover:text-white'
                : 'bg-background text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
            onClick={() => {
              setUserTheme(option.id)
              applyDocumentTheme(option.id)
            }}
          >
            <option.icon className="h-4 w-4" />
            <span className="hidden sm:inline">{option.label}</span>
          </Button>
        )
      })}
    </div>
  )
}

export default ThemeToggle
