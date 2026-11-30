import {
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu'
import { Check, Monitor, Moon, Sun } from 'lucide-react'
import { useUserPresistStore } from '@/lib'
import { applyDocumentTheme, type UserTheme } from '@/utils/theme'
import { useShallow } from 'zustand/react/shallow'

const THEMES: { id: UserTheme; label: string; icon: typeof Sun }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'auto', label: 'System', icon: Monitor },
]

const ThemeSubmenu = () => {
  const { userTheme, setUserTheme } = useUserPresistStore(
    useShallow((state) => ({
      userTheme: state.userTheme as UserTheme,
      setUserTheme: state.setUserTheme,
    }))
  )

  const current = THEMES.find((t) => t.id === userTheme) ?? THEMES[2]

  const changeTheme = (theme: UserTheme) => {
    setUserTheme(theme)
    applyDocumentTheme(theme)
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="flex items-center gap-2">
        <current.icon className="h-4 w-4" />
        <span>Theme</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent>
          {THEMES.map((theme) => (
            <DropdownMenuItem
              key={theme.id}
              onClick={() => changeTheme(theme.id)}
              className="flex items-center justify-between gap-2"
            >
              <span className="flex items-center gap-2">
                <theme.icon className="h-4 w-4" />
                {theme.label}
              </span>
              {theme.id === userTheme && <Check className="h-3.5 w-3.5" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  )
}

export default ThemeSubmenu
