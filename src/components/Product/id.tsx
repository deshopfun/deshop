import { useState } from 'react'
import { useRouter } from 'next/router'
import dynamic from 'next/dynamic'
import ProductRatingsDialog from '@/components/Dialog/ProductRatingsDialog'
import RefundPolicyDialog from '@/components/Dialog/RefundPolicyDialog'
import ShareProductDialog from '@/components/Dialog/ShareProductDialog'
import { getStoredReferral } from '@/utils/referral'
import {
  SectionNav,
  HighlightsSection,
  PlansSection,
  SpecsSection,
  FaqSection,
} from './Productsections'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { AccountBadge } from '@/components/AccountBadge'
import OwnerTabs from './OwnerTabs'
import { OwnerEditProvider } from './OwnerEditContext'
import SectionEditButton from './SectionEditButton'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu'
import {
  Heart,
  MoreHorizontal,
  MessageCircle,
  Flag,
  Star,
  Link2,
  RefreshCcw,
  Tag,
  Coins,
  Receipt,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Zap,
  Check,
  Share2,
} from 'lucide-react'
import ProductPromoteCta from './ProductPromoteCta'
import ProductAISummary from './ProductAISummary'
import ContactSellerButton from '@/components/Chat/ContactSellerButton'
import { openChatWithPeer } from '@/utils/chatNavigate'
import { cn } from '@/lib/utils'
import VideoPlayer from '../Video/VideoPlayer'
import { calcLineAmounts, isFlagTrue, SERVICE_FEE_LABEL } from '@/utils/pricing'
import { GetAbosolutePathByRelative } from '@/utils/image'
import Recommended from './Recommended'
import ImageLightbox from '../Image/ImageLightbox'
import { useProductDetails } from '@/hooks/useProductDetails'
import { NAV_STICKY_TOP, PriceRow } from './ProductDetailParts'
import ProductReviewsSection from './ProductReviewsSection'
import ProductPurchasePanel from './ProductPurchasePanel'
import ProductAboutSection from './ProductAboutSection'
import ProductStorySection from './ProductStorySection'
import { variantIsPurchasable } from '@/utils/productForm'
import DisplayMoney from '@/components/Currency/DisplayMoney'
import { useFiatDisplay } from '@/hooks/useDisplayCurrency'

const ProductGallery = dynamic(() => import('./ProductGallery'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[320px] sm:min-h-[420px] animate-pulse bg-gray-100 rounded-2xl" />
  ),
})

const ProductDetails = () => {
  const router = useRouter()
  const id = typeof router.query.id === 'string' ? router.query.id : ''
  const [shareOpen, setShareOpen] = useState(false)

  const {
    product,
    loading,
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
  } = useProductDetails(id, router.isReady)

  const money = useFiatDisplay({ fromCurrencies: [product?.currency] })

  if (loading || !product) {
    return (
      <div className="container mx-auto max-w-6xl px-4 py-6">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6">
            <div className="min-h-[320px] animate-pulse rounded-2xl border border-border bg-muted sm:min-h-[420px]" />
          </div>
          <div className="flex flex-col gap-4 lg:col-span-6">
            <div className="h-10 w-40 animate-pulse rounded-full bg-muted" />
            <div className="h-8 w-3/4 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-28 animate-pulse rounded-2xl bg-muted" />
            <div className="h-12 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      </div>
    )
  }

  if (product.product_status !== 'active' && uuid !== product.user_uuid) {
    return (
      <div className="container mx-auto py-16 flex flex-col items-center gap-4 text-center">
        <div className="h-16 w-16 rounded-2xl bg-red-50 flex items-center justify-center">
          <AlertCircle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold">Product Not Found</h2>
        <p className="text-muted-foreground text-sm max-w-sm">
          This product does not exist or has been removed.
        </p>
        <Button onClick={() => router.push('/')}>Back to Home</Button>
      </div>
    )
  }

  const lineAmounts =
    currentProductVariant && isSelectOption
      ? calcLineAmounts({
          price: currentProductVariant.price,
          tax: currentProductVariant.tax,
          tip: currentProductVariant.tip,
          discounts: currentProductVariant.discounts,
          taxable: currentProductVariant.taxable,
          quantity,
        })
      : null
  const compareAt = Number(currentProductVariant?.compare_at_price || 0)
  const saleEndsAt = Number(currentProductVariant?.sale_ends_at || 0)
  const saleActive = !saleEndsAt || saleEndsAt > Date.now()
  const showCompareAt =
    !!currentProductVariant &&
    compareAt > 0 &&
    compareAt > Number(currentProductVariant.price || 0) &&
    saleActive
  const saleHoursLeft =
    showCompareAt && saleEndsAt > Date.now()
      ? Math.max(1, Math.ceil((saleEndsAt - Date.now()) / 3600000))
      : 0

  const variantReady = Boolean(currentProductVariant)
  const canBuy =
    product.product_status === 'active' &&
    isSelectOption &&
    variantIsPurchasable(currentProductVariant)

  const openLightbox = (images: string[], index = 0) => {
    if (!images.length) return
    setLightboxImages(images)
    setLightboxIndex(index)
    setLightboxOpen(true)
  }

  const isOwner = uuid === product.user_uuid
  const hasStory =
    !!product.story && (product.story.story_status === 'active' || isOwner)

  const navItems = [
    (product.render_body_html || isOwner) && { id: 'overview', label: 'Overview' },
    ((product.highlights?.length ?? 0) > 0 || isOwner) && { id: 'highlights', label: 'Highlights' },
    (product.plan_image || isOwner) && { id: 'plans', label: 'Plans' },
    ((product.specs?.length ?? 0) > 0 || isOwner) && { id: 'specs', label: 'Specs' },
    ((product.faqs?.length ?? 0) > 0 || isOwner) && { id: 'faq', label: 'FAQ' },
    (hasStory || isOwner) && { id: 'story', label: 'Story' },
    product.ratings?.length > 0 && { id: 'reviews', label: 'Reviews' },
  ].filter(Boolean) as { id: string; label: string }[]

  return (
    <OwnerEditProvider isOwner={isOwner} onTabChange={setTabValue}>
    <div className="container mx-auto flex max-w-6xl flex-col gap-8 px-4 py-6 sm:gap-10">
      {product.product_status === 'archived' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-sky-500/20 bg-sky-500/10 px-4 py-3 text-sm text-sky-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            <strong>Archived</strong> — Hidden from buyers; you can still edit and republish.
          </span>
        </div>
      )}
      {product.product_status === 'draft' && (
        <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-500">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            <strong>Draft</strong> — Edit this product and publish it to the market.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 lg:col-span-6">
          {product.video && (
            <div className="overflow-hidden rounded-2xl border border-border shadow-sm">
              <VideoPlayer videoSrc={product.video} title={product.title} />
            </div>
          )}

          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-b from-muted/50 to-muted/20 shadow-sm">
            <div className="absolute right-3 top-3 z-10">
              <SectionEditButton target="images" label="Edit images" />
            </div>
            <ProductGallery
              title={product.title}
              images={product.images}
              isSelectOption={isSelectOption}
              currentProductVariant={currentProductVariant}
              onOpenLightbox={openLightbox}
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 lg:sticky lg:top-24">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-sky-500/[0.08] via-sky-500/[0.03] to-transparent"
            />
            <div className="relative flex items-center justify-between gap-3">
              <button
                type="button"
                className="group flex min-w-0 items-center gap-2.5"
                onClick={() => router.push(`/profile/${product.username}`)}
              >
                <Avatar className="size-9 overflow-hidden border border-border">
                  <AvatarImage
                    src={GetAbosolutePathByRelative(product.user_avatar_url, 'avatar')}
                  />
                  <AvatarFallback className="bg-sky-500/15 text-sm font-semibold text-sky-500">
                    {product.username?.[0]?.toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col items-start">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span className="truncate text-sm font-semibold transition-colors group-hover:text-sky-500">
                      {product.username}
                    </span>
                    <AccountBadge type={product.user_account_type} compact />
                  </span>
                  <span className="text-[11px] text-muted-foreground">Seller</span>
                </div>
              </button>

              <div className="flex items-center gap-1">
                {!isOwner ? (
                  <ContactSellerButton
                    peerUuid={product.user_uuid}
                    label="Message"
                    size="sm"
                    className="h-9"
                  />
                ) : null}
                {isLogin && (
                  <button
                    type="button"
                    onClick={onClickFavorite}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-full border transition-all',
                      product.collect_status === 'true'
                        ? 'border-sky-500 bg-sky-500 text-white'
                        : 'border-border text-muted-foreground hover:border-sky-500/40 hover:text-sky-500'
                    )}
                  >
                    <Heart className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Share product"
                  title="Share"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-sky-500/40 hover:text-sky-500"
                  onClick={() => setShareOpen(true)}
                >
                  <Share2 className="h-4 w-4" />
                </button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-border transition-colors hover:bg-muted"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    {!isOwner ? (
                      <DropdownMenuItem
                        onClick={() =>
                          openChatWithPeer(router, product.user_uuid, { isLogin })
                        }
                      >
                        <MessageCircle className="mr-2 h-4 w-4" /> Contact seller
                      </DropdownMenuItem>
                    ) : null}
                    <DropdownMenuItem
                      className="text-red-500 focus:text-red-500"
                      onClick={() => {
                        const reportPath = `/report/products/${product.product_id}`
                        if (!isLogin) {
                          void router.push({
                            pathname: '/login',
                            query: { redirect: reportPath },
                          })
                          return
                        }
                        void router.push(reportPath)
                      }}
                    >
                      <Flag className="mr-2 h-4 w-4" /> Report product
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <div className="relative space-y-5">
            {isOwner ? (
              <OwnerTabs
                productId={product.product_id}
                title={product.title}
                slug={product.slug}
                vendor={product.vendor}
                productType={product.product_type}
                tags={product.tags}
                description={product.body_html}
                website={product.website}
                video={product.video}
                isPromote={product.is_promote}
                planImage={product.plan_image}
                planImageCaption={product.plan_image_caption}
                planImageWebsite={product.plan_image_website}
                deliveryMode={product.delivery_mode}
                deliveryType={product.delivery_type}
                deliveryConfig={product.delivery_config}
                options={product.options}
                images={product.images}
                specs={product.specs}
                highlights={product.highlights}
                faqs={product.faqs}
                productStatus={product.product_status}
                currency={product.currency}
                username={product.username}
                tabValue={tabValue}
                setTabValue={setTabValue}
                init={init}
              />
            ) : null}

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {product.product_type && (
                  <Badge variant="secondary" className="text-xs font-medium">
                    {product.product_type}
                  </Badge>
                )}
                {product.vendor && (
                  <Badge variant="outline" className="text-xs font-normal">
                    {product.vendor}
                  </Badge>
                )}
                {product.delivery_mode === 'instant' ? (
                  <Badge
                    variant="outline"
                    className="gap-1 border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                  >
                    <Zap className="h-3 w-3" />
                    {product.delivery_type === 'code_pool'
                      ? 'Instant Delivery · Membership Code'
                      : product.delivery_type === 'file_download'
                        ? 'Instant Delivery · File Download'
                        : product.delivery_type === 'webhook'
                          ? 'Instant Delivery · Auto Provisioning'
                          : 'Instant Delivery · Digital Access'}
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-xs font-normal text-muted-foreground">
                    Manual Delivery
                  </Badge>
                )}
                {product.boost_weight && product.boost_weight > 0 ? (
                  <Badge
                    className={
                      product.boost_kind === 'aisle'
                        ? 'gap-1 border-0 bg-violet-600/95 text-xs font-medium text-white hover:bg-violet-600'
                        : 'gap-1 border-0 bg-sky-500/95 text-xs font-medium text-white hover:bg-sky-500'
                    }
                  >
                    {product.boost_kind === 'aisle' ? 'Aisle boost' : 'Boosted'}
                    {product.boost_ends_at && product.boost_ends_at > Date.now()
                      ? ` · ${Math.max(1, Math.ceil((product.boost_ends_at - Date.now()) / 3600000))}h left`
                      : ''}
                  </Badge>
                ) : null}
              </div>

              <h1 className="text-2xl font-bold leading-[1.15] tracking-tight text-foreground sm:text-[1.85rem]">
                {product.website ? (
                  <a
                    href={product.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 transition-colors hover:text-sky-500"
                  >
                    {product.title}
                    <ExternalLink className="h-4 w-4 opacity-50" />
                  </a>
                ) : (
                  product.title
                )}
              </h1>

              {product.ratings && product.ratings.length > 0 && (
                <button
                  type="button"
                  className="flex w-fit items-center gap-1.5"
                  onClick={() => setOpenRatingsDialog(true)}
                >
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={cn(
                          'h-3.5 w-3.5',
                          s <= Math.round(Number(avgRating))
                            ? 'fill-amber-400 text-amber-400'
                            : 'fill-muted-foreground/30 text-muted-foreground/30'
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-medium text-foreground">{avgRating}</span>
                  <span className="text-xs text-muted-foreground">
                    ({product.ratings.length} reviews)
                  </span>
                </button>
              )}
            </div>

            <ProductAISummary productId={product.product_id} />

            {highlights.length > 0 && (
              <ul className="flex flex-col gap-2.5 rounded-xl border border-sky-500/15 bg-gradient-to-br from-sky-500/[0.05] to-muted/20 p-4">
                {highlights.map((text) => (
                  <li key={text} className="flex items-start gap-2.5 text-sm text-foreground/90">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <span className="leading-snug">{text}</span>
                  </li>
                ))}
              </ul>
            )}

            {product.is_promote === 'false' && (
              <>
                <div className="flex items-start gap-2 rounded-xl border border-sky-500/20 bg-sky-500/10 px-3 py-2.5 text-xs text-sky-700 dark:text-sky-300">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  <p>
                    {product.delivery_mode === 'instant'
                      ? 'Instant digital delivery: once payment is confirmed, your code, file, or access link is delivered automatically — no shipping step.'
                      : 'Digital goods with crypto checkout. After on-chain payment, the seller confirms and completes the order — no shipping step.'}
                  </p>
                </div>

                <div className="flex flex-col gap-5">
                  {currentProductVariant && isSelectOption && lineAmounts ? (
                    <Card className="rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/[0.07] via-card to-card shadow-none">
                      <CardContent className="space-y-3 p-5">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            <DisplayMoney
                              amount={currentProductVariant.price}
                              fromCurrency={product.currency}
                              showOriginal
                            />
                          </span>
                          {showCompareAt && saleHoursLeft > 0 ? (
                            <Badge className="border-0 bg-rose-500/90 text-[10px] font-semibold text-white hover:bg-rose-500">
                              Sale · {saleHoursLeft}h left
                            </Badge>
                          ) : null}
                          {showCompareAt ? (
                            <span className="text-base tabular-nums text-muted-foreground line-through">
                              <DisplayMoney
                                amount={currentProductVariant.compare_at_price}
                                fromCurrency={product.currency}
                              />
                            </span>
                          ) : null}
                          <span className="text-xs text-muted-foreground">per unit</span>
                        </div>

                        <div className="divide-y divide-dashed divide-border rounded-xl border border-border/70 bg-card/60 px-3.5">
                          <PriceRow
                            icon={Coins}
                            label={quantity > 1 ? `Subtotal ×${quantity}` : 'Subtotal'}
                            value={money.format(lineAmounts.subtotal.toString(), product.currency)}
                          />
                          <PriceRow
                            icon={Receipt}
                            label="Tax"
                            hint={
                              isFlagTrue(currentProductVariant.taxable)
                                ? 'Fixed amount per unit'
                                : undefined
                            }
                            value={
                              lineAmounts.tax.gt(0)
                                ? money.format(lineAmounts.tax.toString(), product.currency)
                                : 'Not taxable'
                            }
                            tone={lineAmounts.tax.gt(0) ? 'default' : 'muted'}
                          />
                          <PriceRow
                            icon={Coins}
                            label={SERVICE_FEE_LABEL}
                            hint="Seller-set add-on per unit"
                            value={
                              lineAmounts.tip.gt(0)
                                ? money.format(lineAmounts.tip.toString(), product.currency)
                                : 'None'
                            }
                            tone={lineAmounts.tip.gt(0) ? 'default' : 'muted'}
                          />
                          <PriceRow
                            icon={Tag}
                            label="Discount"
                            hint="Subtracted per unit at checkout"
                            value={
                              lineAmounts.discount.gt(0)
                                ? `−${money.format(lineAmounts.discount.toString(), product.currency)}`
                                : 'None'
                            }
                            tone={lineAmounts.discount.gt(0) ? 'discount' : 'muted'}
                          />
                          <PriceRow
                            label={quantity > 1 ? `You pay ×${quantity}` : 'You pay'}
                            value={money.format(lineAmounts.total.toString(), product.currency)}
                            tone="total"
                          />
                        </div>
                      </CardContent>
                    </Card>
                  ) : null}

                  <ProductPurchasePanel
                    options={product.options}
                    optionOneValue={optionOneValue}
                    optionTwoValue={optionTwoValue}
                    optionThreeValue={optionThreeValue}
                    setOptionOneValue={setOptionOneValue}
                    setOptionTwoValue={setOptionTwoValue}
                    setOptionThreeValue={setOptionThreeValue}
                    productStatus={product.product_status}
                    isSelectOption={isSelectOption}
                    canBuy={!!canBuy}
                    variantReady={variantReady}
                    isOwner={isOwner}
                    quantity={quantity}
                    setQuantity={setQuantity}
                    currentProductVariant={currentProductVariant}
                    onAddToCart={onClickAddToCart}
                    onBuyNow={onClickBuyNow}
                  />
                </div>
              </>
            )}

            {product.is_promote === 'true' &&
              (product.plan_image_website || product.website) && (
                <ProductPromoteCta
                  productId={product.product_id}
                  website={product.website}
                  pricingUrl={product.plan_image_website}
                  pricingCaption={product.plan_image_caption}
                  compact
                />
              )}

            <div className="mt-1 flex flex-col gap-3 sm:flex-row">
              <Button
                variant="outline"
                className="h-10 flex-1 gap-2 rounded-xl"
                onClick={() => router.push(`/profile/${product.username}`)}
              >
                <Link2 className="h-4 w-4" /> More from {product.username}
              </Button>
              {!isOwner ? (
                <ContactSellerButton
                  peerUuid={product.user_uuid}
                  label="Contact seller"
                  size="default"
                  className="h-10 flex-1"
                />
              ) : null}
              {product.is_promote === 'false' && (
                <Button
                  variant="outline"
                  className="h-10 flex-1 gap-2 rounded-xl border-border text-muted-foreground hover:border-sky-500/40 hover:bg-sky-500/5 hover:text-sky-700"
                  onClick={() => setOpenRefundPolicy(true)}
                >
                  <RefreshCcw className="h-4 w-4" /> Refund policy
                </Button>
              )}
            </div>
            </div>
          </div>
        </div>
      </div>

      {navItems.length > 2 && <SectionNav items={navItems} stickyTop={NAV_STICKY_TOP} />}

      {(product.render_body_html || isOwner) && (
        <ProductAboutSection
          html={product.render_body_html || ''}
          showAbout={showAbout}
          setShowAbout={setShowAbout}
          aboutExpanded={aboutExpanded}
          setAboutExpanded={setAboutExpanded}
          forceShow={isOwner}
        />
      )}

      {((product.highlights?.length ?? 0) > 0 || isOwner) && (
        <HighlightsSection items={product.highlights ?? []} />
      )}

      {(product.plan_image || isOwner) && (
        <PlansSection
          productId={product.product_id}
          image={product.plan_image}
          caption={product.plan_image_caption}
          website={product.plan_image_website}
          productWebsite={product.website}
          onOpen={(src) => openLightbox([src])}
        />
      )}

      {((product.specs?.length ?? 0) > 0 || isOwner) && (
        <SpecsSection items={product.specs ?? []} />
      )}

      {((product.faqs?.length ?? 0) > 0 || isOwner) && (
        <FaqSection items={product.faqs ?? []} />
      )}

      {(hasStory || isOwner) && (
        <ProductStorySection
          story={product.story}
          storyHtml={storyHtml}
          showStory={showStory}
          setShowStory={setShowStory}
        />
      )}

      {(Number(product.rating_count) > 0 || (product.ratings && product.ratings.length > 0)) && (
        <ProductReviewsSection
          ratings={product.ratings || []}
          avgRating={avgRating}
          ratingCount={product.rating_count}
          histogram={product.rating_histogram}
          onViewAll={() => setOpenRatingsDialog(true)}
        />
      )}

      {product.product_status === 'active' && (
        <Recommended
          productType={product.product_type}
          excludeId={product.product_id}
          pageSize={5}
        />
      )}

      <ProductRatingsDialog
        product_id={product.product_id}
        openDialog={openRatingsDialog}
        setOpenDialog={setOpenRatingsDialog}
        ratings={product.ratings || []}
        rating_average={product.rating_average}
        rating_count={product.rating_count}
        rating_histogram={product.rating_histogram}
      />
      <RefundPolicyDialog openDialog={openRefundPolicy} setOpenDialog={setOpenRefundPolicy} />

      <ShareProductDialog
        open={shareOpen}
        onOpenChange={setShareOpen}
        title={product.title}
        slug={product.slug || String(product.product_id)}
        sellerUsername={product.username}
        coverSrc={product.images?.[0]?.src}
        priceLabel={
          currentProductVariant?.price
            ? `${product.currency || 'USD'} ${currentProductVariant.price}`
            : ''
        }
        referralCode={
          isOwner ? product.username : getStoredReferral() || undefined
        }
      />

      <ImageLightbox
        images={lightboxImages}
        index={lightboxIndex}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChange={setLightboxIndex}
      />
    </div>
    </OwnerEditProvider>
  )
}

export default ProductDetails
