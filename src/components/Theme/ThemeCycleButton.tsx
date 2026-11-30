import { Button } from '@/components/ui/button'
import { useUserPresistStore } from '@/lib'
import { cn } from '@/lib/utils'
import { applyDocumentTheme, type UserTheme } from '@/utils/theme'
import { Monitor, Moon, Sun } from 'lucide-react'
import { useShallow } from 'zustand/react/shallow'

const CYCLE: UserTheme[] = ['light', 'dark', 'auto']

const ICONS = {
  light: Sun,
  dark: Moon,
  auto: Monitor,
} as const

const LABELS = {
  light: 'Light theme',
  dark: 'Dark theme',
  auto: 'System theme',
} as const

type Props = {
  className?: string
  iconClassName?: string
}

/** Header control: cycles Light → Dark → System. */
const ThemeCycleButton = ({ className, iconClassName }: Props) => {
  const { userTheme, setUserTheme } = useUserPresistStore(
    useShallow((state) => ({
      userTheme: state.userTheme as UserTheme,
      setUserTheme: state.setUserTheme,
    }))
  )

  const theme = CYCLE.includes(userTheme) ? userTheme : 'auto'
  const Icon = ICONS[theme]
  const next = CYCLE[(CYCLE.indexOf(theme) + 1) % CYCLE.length]

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={className}
      aria-label={`${LABELS[theme]}. Switch to ${LABELS[next]}.`}
      title={LABELS[theme]}
      onClick={() => {
        setUserTheme(next)
        applyDocumentTheme(next)
      }}
    >
      <Icon className={cn('h-5 w-5', iconClassName)} />
    </Button>
  )
}

export default ThemeCycleButton
