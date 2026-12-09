import { useRouter } from 'next/router'
import { useCartPresistStore, useSnackPresistStore, useUserPresistStore } from '@/lib'
import axios from '@/utils/http/axios'
import { Http } from '@/utils/http/http'
import { useEffect, useRef, useState } from 'react'
import { COLLECT_TYPE } from '@/packages/constants'
import { marked } from 'marked'
import { ProductType, ProductVariantType } from '@/utils/types'
import { sanitizeHtml } from '@/utils/sanitizeHtml'
import Decimal from 'decimal.js'
import { useShallow } from 'zustand/react/shallow'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryClient'
import type { ApiResponse } from '@/utils/http/types'
import { useToggleCollect } from '@/hooks/queries/useCollect'
import { useRecordBrowseHistory } from '@/hooks/queries/useBrowseHistory'
import { goProtected } from '@/utils/authRoute'
import { getErrorMessage, toUserMessage } from '@/utils/http/toUserMessage'
import {
  splitOptionValues,
  variantAllowsOversell,
  variantIsPurchasable,
  variantMaxQuantity,
} from '@/utils/productForm'

type ProductDetailResult = {
  product: ProductType
  storyHtml: string
}

async function fetchProductDetail(id: string, isLogin: boolean): Promise<ProductDetailResult> {
  const endpoint = isLogin ? Http.product_by_login_id : Http.product_by_id
  const isNumericId = /^\d+$/.test(String(id))
  const response = (await axios.get(endpoint, {
    params: isNumericId ? { product_id: id } : { slug: id },
  })) as ApiResponse<ProductType & { story?: { body_html?: string } }>

  if (!response.result) {
    throw new Error(toUserMessage(response.message, 'Failed to load product'))
  }

  return {
    product: {
      ...response.data,
      render_body_html: sanitizeHtml(await marked(response.data.body_html || '')),
    },
    storyHtml: response.data.story?.body_html
      ? sanitizeHtml(await marked(response.data.story.body_html))
      : '',
  }
}

export function useProductDetails(id: string, routerReady: boolean) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const toggleCollect = useToggleCollect()
  const recordBrowseHistory = useRecordBrowseHistory()

  const [openRatingsDialog, setOpenRatingsDialog] = useState(false)
  const [openRefundPolicy, setOpenRefundPolicy] = useState(false)
  const [tabValue, setTabValue] = useState('0')
  const [optionOneValue, setOptionOneValue] = useState('')
  const [optionTwoValue, setOptionTwoValue] = useState('')
  const [optionThreeValue, setOptionThreeValue] = useState('')
  const [currentProductVariant, setCurrentProductVariant] = useState<ProductVariantType>()
  const [isSelectOption, setIsSelectOption] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [showStory, setShowStory] = useState(false)
  const [showAbout, setShowAbout] = useState(true)
  const [aboutExpanded, setAboutExpanded] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [lightboxImages, setLightboxImages] = useState<string[]>([])

  const { uuid, isLogin } = useUserPresistStore(
    useShallow((state) => ({
      uuid: state.uuid,
      isLogin: state.isLogin,
    }))
  )

  const refreshProduct = async () => {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.products.detail(id, isLogin),
    })
  }

  const { addToCart: addCartLine } = useCartPresistStore(
    useShallow((state) => ({
      addToCart: state.addToCart,
    }))
  )

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const showError = (msg: string) => {
    setSnackSeverity('error')
    setSnackMessage(msg)
    setSnackOpen(true)
  }
  const showSuccess = (msg: string) => {
    setSnackSeverity('success')
    setSnackMessage(msg)
    setSnackOpen(true)
  }

  const productQuery = useQuery({
    queryKey: queryKeys.products.detail(id, isLogin),
    queryFn: () => fetchProductDetail(id, isLogin),
    enabled: routerReady && !!id,
  })

  const product = productQuery.data?.product
  const storyHtml = productQuery.data?.storyHtml || ''

  useEffect(() => {
    if (productQuery.isError) {
      showError(getErrorMessage(productQuery.error, 'Something went wrong. Please try again.'))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productQuery.isError, productQuery.error])

  // Silently record product views for signed-in users (browsing history).
  const recordedProductIdRef = useRef<number | null>(null)
  useEffect(() => {
    if (!isLogin || !product?.product_id) return
    const pid = Number(product.product_id)
    if (!pid || recordedProductIdRef.current === pid) return
    recordedProductIdRef.current = pid
    void recordBrowseHistory.mutateAsync(pid).catch(() => {
      // non-blocking — allow retry on next mount if this failed
      if (recordedProductIdRef.current === pid) recordedProductIdRef.current = null
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLogin, product?.product_id])

  // Default-select first trimmed option values once product options load.
  useEffect(() => {
    if (!product?.options?.length) return
    const o0 = splitOptionValues(product.options[0]?.value ?? '')
    const o1 = splitOptionValues(product.options[1]?.value ?? '')
    const o2 = splitOptionValues(product.options[2]?.value ?? '')
    if (o0[0] && !optionOneValue) setOptionOneValue(o0[0])
    if (o1[0] && !optionTwoValue) setOptionTwoValue(o1[0])
    if (o2[0] && !optionThreeValue) setOptionThreeValue(o2[0])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.product_id, product?.options])

  useEffect(() => {
    const initOptionValue = async () => {
      if (!product) return
      const one = optionOneValue.trim()
      const two = optionTwoValue.trim()
      const three = optionThreeValue.trim()
      let option = ''
      switch (product.options.length) {
        case 3:
          if (!one || !two || !three) return
          option = `${one},${two},${three}`
          break
        case 2:
          if (!one || !two) return
          option = `${one},${two}`
          break
        case 1:
          if (!one) return
          option = one
          break
        default:
          return
      }
      setIsSelectOption(true)
      try {
        const response = (await axios.get(Http.product_variant_by_option, {
          params: { product_id: product.product_id, option },
        })) as ApiResponse<ProductVariantType>
        if (response.result && response.data) {
          setCurrentProductVariant({
            ...response.data,
            inventory_policy: response.data.inventory_policy,
            taxable: response.data.taxable,
            is_virtual: response.data.is_virtual,
          })
          const max = variantMaxQuantity(response.data)
          setQuantity((q) => Math.min(Math.max(q, 1), Math.max(max, 1)))
        } else {
          setCurrentProductVariant(undefined)
          setQuantity(1)
        }
      } catch {
        showError('Something went wrong. Please try again.')
      }
    }

    initOptionValue()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionOneValue, optionTwoValue, optionThreeValue, product?.product_id])

  const buildOption = () => {
    if (!product) return null
    const one = optionOneValue.trim()
    const two = optionTwoValue.trim()
    const three = optionThreeValue.trim()
    switch (product.options.length) {
      case 3:
        if (!one || !two || !three) return null
        return `${one},${two},${three}`
      case 2:
        if (!one || !two) return null
        return `${one},${two}`
      case 1:
        if (!one) return null
        return one
      default:
        return null
    }
  }

  const addToCart = () => {
    if (!product || !currentProductVariant) return
    const option = buildOption()
    if (option === null) return

    addCartLine(product.user_uuid, {
      productId: product.product_id,
      option,
      quantity,
      snapshotTitle: product.title,
      snapshotImage: String(currentProductVariant.image ?? ''),
      snapshotSlug: product.slug,
    })
  }

  const assertCanPurchase = () => {
    if (!product || !currentProductVariant) {
      showError('This option is not available for purchase yet.')
      return false
    }
    if (quantity <= 0) {
      showError('At least one quantity is required.')
      return false
    }
    if (!variantIsPurchasable(currentProductVariant)) {
      showError('Sorry, this product is sold out.')
      return false
    }
    const max = variantMaxQuantity(currentProductVariant)
    if (quantity > max && !variantAllowsOversell(currentProductVariant.inventory_policy)) {
      showError('Not enough stock for the selected quantity.')
      return false
    }
    if (uuid === product.user_uuid) {
      showError('Cannot buy your own products.')
      return false
    }
    return true
  }

  const onClickAddToCart = () => {
    if (!assertCanPurchase()) return
    addToCart()
    showSuccess('Added to cart successfully')
  }

  const onClickBuyNow = () => {
    if (!assertCanPurchase() || !product) return
    addToCart()
    // Guests land on checkout URL; Index shows AuthRequiredGate in place.
    goProtected(router, `/checkout/${product.user_uuid}`)
  }

  const onClickFavorite = async () => {
    if (!product?.product_id) return showError('Invalid product')
    try {
      await toggleCollect.mutateAsync({
        collect_type: COLLECT_TYPE.PRODUCT,
        bind_id: product.product_id,
      })
      await queryClient.invalidateQueries({
        queryKey: queryKeys.products.detail(id, isLogin),
      })
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const avgRating =
    product?.rating_average && String(product.rating_average).trim() !== ''
      ? String(product.rating_average)
      : product?.ratings?.length
        ? product.ratings
            .reduce((s, r) => s.plus(new Decimal(r.number ?? 0)), new Decimal(0))
            .dividedBy(product.ratings.length)
            .toFixed(1)
        : '0.0'

  const highlights = (
    product?.highlights?.length
      ? product.highlights.map((h) => h.title)
      : (product?.tags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
  ).slice(0, 4)

  const init = async (_productId?: string | number) => {
    await refreshProduct()
  }

  return {
    product,
    loading: productQuery.isLoading,
    storyHtml,
    openRatingsDialog,
    setOpenRatingsDialog,
    openRefundPolicy,
    setOpenRefundPolicy,
    tabValue,
    setTabValue,
    optionOneValue,
    setOptionOneValue,
    optionTwoValue,
    setOptionTwoValue,
    optionThreeValue,
    setOptionThreeValue,
    currentProductVariant,
    isSelectOption,
    quantity,
    setQuantity,
    showStory,
    setShowStory,
    showAbout,
    setShowAbout,
    aboutExpanded,
    setAboutExpanded,
    lightboxOpen,
    setLightboxOpen,
    lightboxIndex,
    setLightboxIndex,
    lightboxImages,
    setLightboxImages,
    uuid,
    isLogin,
    avgRating,
    highlights,
    onClickAddToCart,
    onClickBuyNow,
    onClickFavorite,
    init,
  }
}
