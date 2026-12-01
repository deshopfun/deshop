import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

/** Storefront section → product editor tab + in-editor anchor. */
export type OwnerEditTarget =
  | 'basics'
  | 'images'
  | 'options'
  | 'highlights'
  | 'specs'
  | 'faqs'
  | 'plans'
  | 'variants'
  | 'story'
  | 'rating'

export function ownerEditTab(target?: OwnerEditTarget): string {
  switch (target) {
    case 'variants':
      return '1'
    case 'story':
      return '2'
    case 'rating':
      return '3'
    default:
      return '0'
  }
}

export function ownerEditAnchor(target?: OwnerEditTarget): string | null {
  switch (target) {
    case 'basics':
      return 'edit-basics'
    case 'images':
      return 'edit-images'
    case 'options':
      return 'edit-options'
    case 'highlights':
      return 'edit-highlights'
    case 'specs':
      return 'edit-specs'
    case 'faqs':
      return 'edit-faqs'
    case 'plans':
      return 'edit-plans'
    case 'variants':
      return 'edit-variants'
    case 'story':
      return 'edit-story'
    case 'rating':
      return 'edit-rating'
    default:
      return null
  }
}

type OwnerEditContextValue = {
  isOwner: boolean
  open: boolean
  focusTarget?: OwnerEditTarget
  openEdit: (target?: OwnerEditTarget) => void
  setOpen: (open: boolean) => void
  clearFocus: () => void
}

const OwnerEditContext = createContext<OwnerEditContextValue | null>(null)

export function OwnerEditProvider({
  isOwner,
  onTabChange,
  children,
}: {
  isOwner: boolean
  onTabChange: (tab: string) => void
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [focusTarget, setFocusTarget] = useState<OwnerEditTarget | undefined>()

  const openEdit = useCallback(
    (target?: OwnerEditTarget) => {
      if (!isOwner) return
      if (target) {
        onTabChange(ownerEditTab(target))
        setFocusTarget(target)
      } else {
        setFocusTarget(undefined)
      }
      setOpen(true)
    },
    [isOwner, onTabChange]
  )

  const clearFocus = useCallback(() => setFocusTarget(undefined), [])

  const value = useMemo(
    () => ({
      isOwner,
      open,
      focusTarget,
      openEdit,
      setOpen,
      clearFocus,
    }),
    [isOwner, open, focusTarget, openEdit, clearFocus]
  )

  return <OwnerEditContext.Provider value={value}>{children}</OwnerEditContext.Provider>
}

export function useOwnerEdit() {
  const ctx = useContext(OwnerEditContext)
  if (!ctx) {
    return {
      isOwner: false,
      open: false,
      focusTarget: undefined as OwnerEditTarget | undefined,
      openEdit: (_target?: OwnerEditTarget) => {},
      setOpen: (_open: boolean) => {},
      clearFocus: () => {},
    }
  }
  return ctx
}
