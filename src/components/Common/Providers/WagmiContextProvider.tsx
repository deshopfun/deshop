import { createAppKit } from '@reown/appkit/react'
import { mainnet } from '@reown/appkit/networks'
import React, { type ReactNode } from 'react'
import { cookieToInitialState, WagmiProvider, type Config } from 'wagmi'
import { GetAllSupportAppKitNetwork } from '@/utils/web3'
import { SITE_URL, WALLETCONNECT_PROJECT_ID } from '@/packages/constants'
import { wagmiAdapter } from './WagmiAdapter'
import { appKitCustomRpcUrls } from './wagmiRpc'

export const projectId = WALLETCONNECT_PROJECT_ID
if (!projectId) throw new Error('Project ID is not defined')

export const networks = GetAllSupportAppKitNetwork()
if (!networks) throw new Error('Networks ID is not defined')

declare global {
  var __APPKIT_INITIALIZED__: boolean | undefined
}

// This module is only loaded client-side via next/dynamic `{ ssr: false }`.
// createAppKit must run before any useAppKit* hooks — not in useEffect.
if (typeof window !== 'undefined' && !globalThis.__APPKIT_INITIALIZED__) {
  createAppKit({
    adapters: [wagmiAdapter],
    projectId: projectId!,
    networks,
    defaultNetwork: mainnet,
    customRpcUrls: appKitCustomRpcUrls,
    // Don't force the Switch Network modal when a reconnected wallet is on
    // another chain — payment UI asks to switch only on user click.
    allowUnsupportedChain: true,
    // Must match the page origin; SITE_URL is production canonical and warns on localhost.
    metadata: {
      name: 'Deshop',
      description: 'Decentralized open source product display and trading platform',
      url: window.location.origin || SITE_URL,
      icons: [`${window.location.origin || SITE_URL}/icon-192.png`],
    },
    features: {
      analytics: false,
      socials: [],
      email: false,
      onramp: false,
      swaps: false,
      history: false,
    },
  })
  globalThis.__APPKIT_INITIALIZED__ = true
}

function WagmiContextProvider({
  children,
  cookies,
}: {
  children: ReactNode
  cookies: string | null
}) {
  const initialState = cookieToInitialState(wagmiAdapter.wagmiConfig as Config, cookies)

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig as Config} initialState={initialState}>
      {children}
    </WagmiProvider>
  )
}

export default WagmiContextProvider
