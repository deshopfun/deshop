import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Tailwind v4 `size-*` is not treated as conflicting with `w-*`/`h-*` by default.
const twMerge = extendTailwindMerge({
  extend: {
    conflictingClassGroups: {
      w: ["size"],
      h: ["size"],
      size: ["w", "h"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
