import { type ReactNode } from 'react'
import dynamic from 'next/dynamic'

/** Client-only AppKit/wagmi tree — never SSR, never mount globally. */
const WagmiContextProvider = dynamic(() => import('./WagmiContextProvider'), {
  ssr: false,
})

type Props = {
  children: ReactNode
  cookies?: string | null
}

const Web3Provider = ({ children, cookies = null }: Props) => {
  return <WagmiContextProvider cookies={cookies}>{children}</WagmiContextProvider>
}

export default Web3Provider
