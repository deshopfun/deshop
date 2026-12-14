import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import type { ApiResponse } from '@/utils/http/types'
import type {
  AddressType,
  OrderType,
  ProductType,
  TransactionType,
  UserType,
  WalletBalancesType,
  WalletLightningType,
  WalletType,
} from '@/utils/types'
import type { CHAINIDS } from '@/packages/constants'
import { toUserMessage } from '@/utils/http/toUserMessage'

export const manageKeys = {
  products: ['manage', 'products'] as const,
  wallets: ['manage', 'wallets'] as const,
  walletBalances: (currency: string) => ['manage', 'wallet-balances', currency] as const,
  lightning: ['manage', 'lightning'] as const,
  orders: (kind: string) => ['manage', 'orders', kind] as const,
  addresses: (kind: string) => ['manage', 'addresses', kind] as const,
  transactions: ['manage', 'transactions'] as const,
  user: ['manage', 'user'] as const,
}

export function useManageProducts(enabled = true) {
  return useQuery({
    queryKey: manageKeys.products,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.product)) as ApiResponse<ProductType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load products'))
      return response.data ?? []
    },
  })
}

export function useManageWallets(enabled = true) {
  return useQuery({
    queryKey: manageKeys.wallets,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.wallet)) as ApiResponse<WalletType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load wallets'))
      return response.data ?? []
    },
  })
}

export function useWalletBalances(currency: string, enabled = true) {
  const vs = String(currency || 'USD').trim().toUpperCase() || 'USD'
  return useQuery({
    queryKey: manageKeys.walletBalances(vs),
    enabled: enabled && !!vs,
    staleTime: 30_000,
    refetchInterval: 60_000,
    queryFn: async () => {
      const response = (await axios.get(Http.wallet_balances, {
        params: { currency: vs },
      })) as ApiResponse<WalletBalancesType>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load wallet balances'))
      }
      return (
        response.data ?? {
          currency: vs,
          currency_symbol: '$',
          total_fiat: '0',
          rows: [],
          partial_errors: 0,
        }
      )
    },
  })
}

export function useManageLightning(enabled = true) {
  return useQuery({
    queryKey: manageKeys.lightning,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.wallet_lightning)) as ApiResponse<WalletLightningType>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to load lightning wallet'))
      }
      return (
        response.data ?? {
          kind: '',
          server: '',
          enabled: 'false',
          has_macaroon: 'false',
          has_cert: 'false',
          has_access_token: 'false',
          configured: 'false',
        }
      )
    },
  })
}

export function useUpsertLightning() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      kind: string
      server: string
      macaroon?: string
      cert_thumbprint?: string
      access_token?: string
      rune?: string
      wallet_id?: string
      enabled?: boolean
      test_only?: boolean
    }) => {
      const response = (await axios.put(Http.wallet_lightning, payload)) as ApiResponse<WalletLightningType>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to save lightning wallet'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.lightning })
    },
  })
}

export function useSetLightningEnabled() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = (await axios.put(Http.wallet_lightning_enabled, { enabled })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to update lightning status'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.lightning })
    },
  })
}

export function useManageOrders(kind: 'buy' | 'sell', enabled = true) {
  return useQuery({
    queryKey: manageKeys.orders(kind),
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.order, {
        params: { kind },
      })) as ApiResponse<OrderType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load orders'))
      return response.data ?? []
    },
  })
}

export function useManageAddresses(kind: 'received' | 'delivery', enabled = true) {
  return useQuery({
    queryKey: manageKeys.addresses(kind),
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.address, {
        params: { kind },
      })) as ApiResponse<AddressType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load addresses'))
      return response.data ?? []
    },
  })
}

export function useManageTransactions(enabled = true) {
  return useQuery({
    queryKey: manageKeys.transactions,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.transaction)) as ApiResponse<TransactionType[]>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load transactions'))
      return response.data ?? []
    },
  })
}

export function useManageUser(enabled = true) {
  return useQuery({
    queryKey: manageKeys.user,
    enabled,
    queryFn: async () => {
      const response = (await axios.get(Http.user_manage)) as ApiResponse<UserType>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to load manage profile'))
      return response.data
    },
  })
}

export function useUpdateWalletCoin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      chain_id: CHAINIDS
      disable_coin: string
    }) => {
      const response = (await axios.put(Http.wallet, {
        handle: 'false',
        ...payload,
      })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Update failed'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
      void queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
    },
  })
}

export function useBindWalletAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { chain_id: CHAINIDS; address: string; label?: string }) => {
      const response = (await axios.put(Http.wallet, {
        handle: 'true',
        ...payload,
      })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Failed to bind address'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
      void queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
    },
  })
}

export function useCreateWalletAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      chain_id: CHAINIDS
      address: string
      label?: string
      is_default?: string
    }) => {
      const response = (await axios.post(Http.wallet_address, payload)) as ApiResponse<{
        address_id: number
      }>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to add receive address'))
      }
      return response.data
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
      void queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
    },
  })
}

export function useUpdateWalletAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      address_id: number
      address?: string
      label?: string
      is_default?: string
    }) => {
      const response = (await axios.put(Http.wallet_address, payload)) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to update receive address'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
      void queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
    },
  })
}

export function useDeleteWalletAddress() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { address_id: number }) => {
      const response = (await axios.delete(Http.wallet_address, {
        data: payload,
      })) as ApiResponse<unknown>
      if (!response.result) {
        throw new Error(toUserMessage(response.message, 'Failed to delete receive address'))
      }
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.wallets })
      void queryClient.invalidateQueries({ queryKey: ['manage', 'wallet-balances'] })
    },
  })
}

export function useSetDefaultAddress(kind: 'received' | 'delivery') {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { address_id: number; is_default: string }) => {
      const response = (await axios.put(Http.address, payload)) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Update failed'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.addresses(kind) })
    },
  })
}

export function useDeleteAddress(kind: 'received' | 'delivery') {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (address_id: number) => {
      const response = (await axios.delete(Http.address, {
        params: { address_id },
      })) as ApiResponse<unknown>
      if (!response.result) throw new Error(toUserMessage(response.message, 'Delete failed'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.addresses(kind) })
    },
  })
}

export type AddressPayload = {
  first_name: string
  last_name: string
  email: string
  company: string
  phone: string
  country: string
  country_code: string
  city: string
  province: string
  province_code: string
  zip: string
  address_one: string
  address_two: string
}

export function useSaveAddress(kind: 'received' | 'delivery') {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: {
      handle: 1 | 2
      address_id?: number
      payload: AddressPayload
    }) => {
      let response: ApiResponse<unknown>
      if (input.handle === 1) {
        response = (await axios.post(Http.address, {
          ...input.payload,
          kind,
        })) as ApiResponse<unknown>
      } else {
        response = (await axios.put(Http.address, {
          ...input.payload,
          address_id: input.address_id,
        })) as ApiResponse<unknown>
      }
      if (!response.result) throw new Error(toUserMessage(response.message, 'Save failed'))
      return response
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: manageKeys.addresses(kind) })
    },
  })
}
