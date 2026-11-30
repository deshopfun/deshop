import { ReactNode, useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import ErrorBoundary from '../ErrorBoundary'
import PersistHydration from './PersistHydration'
import ThemeSync from './ThemeSync'
import { createAppQueryClient } from '@/lib/queryClient'

const Providers = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(() => createAppQueryClient())

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <PersistHydration />
        <ThemeSync />
        {children}
      </QueryClientProvider>
    </ErrorBoundary>
  )
}

export default Providers
