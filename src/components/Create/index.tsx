import { useSnackPresistStore, useUserPresistStore } from '@/lib'
import { DEFAULT_PRODUCT_TYPE, PRODUCT_TYPE } from '@/packages/constants'
import { useState } from 'react'
import {
  ProductFaqType,
  ProductHighlightType,
  ProductImageType,
  ProductOptionType,
  ProductSpecType,
} from '@/utils/types'
import { uploadFiles } from '@/utils/upload'
import { parseProductImport, pickImportField } from '@/utils/productImport'
import { useRouter } from 'next/router'
import { useCreateProduct } from '@/hooks/queries/useCreateProduct'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, PackagePlus } from 'lucide-react'
import CreateImportPanel from './CreateImportPanel'
import CreatePreview from './CreatePreview'
import CreateOptionsCard from './CreateOptionsCard'
import CreateDetailsCard from './CreateDetailsCard'
import CreateAIAssist from './CreateAIAssist'
import DeliveryConfigCard, {
  type DeliveryMode,
  type DeliveryType,
} from '@/components/Product/DeliveryConfigCard'
import ProductImageGrid from '@/components/Product/ProductImageGrid'
import { ACCEPT_TYPES, MAX_SIZE, PLAN_MAX_SIZE } from '@/components/Product/ProductFormParts'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { mapImagesWithDimensions } from '@/utils/image'
import { normalizeProductSlug, validateProductBaseInput } from '@/utils/productForm'

const Create = () => {
  const router = useRouter()
  const createProduct = useCreateProduct()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [vendor, setVendor] = useState('')
  const [productType, setProductType] = useState<string>(DEFAULT_PRODUCT_TYPE)
  const [tags, setTags] = useState('')
  const [description, setDescription] = useState('')
  const [website, setWebsite] = useState('')
  const [video, setVideo] = useState('')
  const [options, setOptions] = useState<{ name: string; value: string }[]>([
    { name: '', value: '' },
  ])
  const [imageList, setImageList] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [planImage, setPlanImage] = useState('')
  const [planImageCaption, setPlanImageCaption] = useState('')
  const [planImageWebsite, setPlanImageWebsite] = useState('')
  const [uploadingPlan, setUploadingPlan] = useState(false)

  // Import related
  const [importText, setImportText] = useState('')
  const [parsing, setParsing] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [isPromote, setIsPromote] = useState(false)
  const [highlights, setHighlights] = useState<ProductHighlightType[]>([])
  const [specs, setSpecs] = useState<ProductSpecType[]>([])
  const [faqs, setFaqs] = useState<ProductFaqType[]>([])
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('manual')
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('manual_note')
  const [deliveryConfig, setDeliveryConfig] = useState('')

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )
  const { isLogin } = useUserPresistStore(
    useShallow((state) => ({
      isLogin: state.isLogin,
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

  // ========== Option helpers ==========
  const addOption = () => {
    if (options.length >= 3) return
    setOptions([...options, { name: '', value: '' }])
  }

  const removeOption = (index: number) => {
    if (options.length <= 1) return
    setOptions(options.filter((_, i) => i !== index))
  }

  const updateOption = (index: number, field: 'name' | 'value', val: string) => {
    const next = [...options]
    next[index] = { ...next[index], [field]: val }
    setOptions(next)
  }

  // ========== Parse & Fill ==========
  const parseAndFill = (raw: string) => {
    if (!raw.trim()) {
      showError('Please paste text or upload a file first')
      return
    }

    setParsing(true)
    try {
      const data = parseProductImport(raw)

      if (!data.title && !data.Title) {
        showError('Failed to parse. Please check the text format')
        return
      }

      const get = (...keys: string[]) => pickImportField(data, ...keys)

      const newTitle = get('title', 'Title')
      const newSlug = get('slug', 'Slug')
      const newVendor = get('vendor', 'Vendor')
      const newType = get('product_type', 'productType', 'Type', 'type')
      const newTags = get('tags', 'Tags')
      const newDesc = get('description', 'Description', 'body_html', 'body')
      const newPromote = get('is_promote', 'IsPromote', 'Promote', 'promote')

      const newWebsite = get('website', 'Website')
      const newVideo = get('video', 'Video')
      const newPlan = get('plan_image', 'PlanImage', 'planImage')
      const newPlanCaption = get('plan_image_caption', 'PlanImageCaption')
      const newPlanWebsite = get('plan_image_website', 'PlanImageWebsite')

      if (newTitle) setTitle(newTitle)
      if (newSlug) setSlug(newSlug)
      if (newVendor) setVendor(newVendor)
      if (newTags) setTags(newTags)
      if (newDesc) setDescription(newDesc)
      if (newWebsite) setWebsite(newWebsite)
      if (newVideo) setVideo(newVideo)
      if (newPlan) setPlanImage(newPlan)
      if (newPlanCaption) setPlanImageCaption(newPlanCaption)
      if (newPlanWebsite) setPlanImageWebsite(newPlanWebsite)
      if (newPromote) setIsPromote(newPromote === 'true')

      if (newType) {
        const matched = Object.values(PRODUCT_TYPE).find(
          (v) => String(v).toLowerCase() === newType.toLowerCase()
        )
        if (matched) setProductType(matched as string)
      }

      // Options
      if (Array.isArray(data.options) && data.options.length > 0) {
        const parsed = data.options.slice(0, 3).map((opt) => ({
          name: opt.name || '',
          value: opt.value || '',
        }))
        setOptions(parsed.length > 0 ? parsed : [{ name: '', value: '' }])
      } else {
        const list: { name: string; value: string }[] = []
        const o1 = get('Option1', 'option1')
        const v1 = get('Values1', 'values1')
        const o2 = get('Option2', 'option2')
        const v2 = get('Values2', 'values2')
        const o3 = get('Option3', 'option3')
        const v3 = get('Values3', 'values3')

        if (o1 || v1) list.push({ name: o1, value: v1 })
        if (o2 || v2) list.push({ name: o2, value: v2 })
        if (o3 || v3) list.push({ name: o3, value: v3 })

        setOptions(list.length > 0 ? list : [{ name: '', value: '' }])
      }

      showSuccess('Parsed successfully. Form has been filled. Please review and submit.')
    } catch (e) {
      console.error(e)
      showError('An error occurred while parsing. Please check the text format')
    } finally {
      setParsing(false)
    }
  }

  const handleImportFile = (files: FileList | null) => {
    if (!files || files.length === 0) return
    const file = files[0]
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string
      if (content) {
        setImportText(content)
        parseAndFill(content)
      }
    }
    reader.onerror = () => showError('Failed to read the file')
    reader.readAsText(file)
  }

  const uploadFile = async (files: FileList | null) => {
    // Empty list = cancelled native picker; ignore silently.
    if (!files || !files.length) return

    const validFiles = Array.from(files).filter((file) => {
      if (!ACCEPT_TYPES.includes(file.type)) {
        showError(`${file.name}: unsupported file type`)
        return false
      }
      if (file.size > MAX_SIZE) {
        showError(`${file.name}: exceeds 3MB`)
        return false
      }
      return true
    })
    if (!validFiles.length) return

    setUploading(true)
    try {
      const urls = await uploadFiles(validFiles)
      setImageList((prev) => [...prev, ...urls])
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    } finally {
      setUploading(false)
    }
  }

  const removeImage = (index: number) => {
    setImageList((prev) => prev.filter((_, i) => i !== index))
  }

  const uploadPlanImage = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return showError('No file selected')
    if (!ACCEPT_TYPES.includes(file.type)) return showError('Unsupported file type')
    if (file.size > PLAN_MAX_SIZE) return showError('Plan image exceeds 1MB')
    setUploadingPlan(true)
    try {
      const urls = await uploadFiles([file])
      if (urls[0]) setPlanImage(urls[0])
      else showError('Upload failed. Please try again.')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    } finally {
      setUploadingPlan(false)
    }
  }

  const onClickCreateProduct = async () => {
    if (!isLogin) return showError('Please sign in to continue')
    const baseErr = validateProductBaseInput({
      title,
      slug,
      productType,
      tags,
      description,
      website,
      video,
      planImageWebsite,
    })
    if (baseErr) return showError(baseErr)

    const productOption: ProductOptionType[] = []
    for (const opt of options) {
      const name = opt.name.trim()
      const value = opt.value.trim()
      if (!name && !value) continue
      if (!name || !value) {
        return showError('Each option needs both a name and comma-separated values')
      }
      const arr = value
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
      if (arr.length === 0) return showError('Each option needs at least one value')
      if (new Set(arr.map((v) => v.toLowerCase())).size !== arr.length) {
        return showError('Product option has duplicate values')
      }
      productOption.push({ name, value: arr.join(',') })
    }
    if (productOption.length === 0) return showError('At least one product option is needed')
    if (imageList.length === 0) return showError('At least one image is needed')
    const lowerSlug = normalizeProductSlug(slug)

    try {
      const productImages: ProductImageType[] = await mapImagesWithDimensions(imageList)
      const data = await createProduct.mutateAsync({
        title: title.trim(),
        slug: lowerSlug,
        body_html: description.trim(),
        product_type: productType,
        tags: tags.trim(),
        vendor: vendor.trim(),
        website: website.trim() || undefined,
        video: video.trim() || undefined,
        images: productImages,
        options: productOption,
        is_promote: isPromote ? 'true' : 'false',
        plan_image: planImage || undefined,
        plan_image_caption: planImage ? planImageCaption.trim() : undefined,
        plan_image_website: planImageWebsite.trim() || undefined,
        delivery_mode: deliveryMode,
        delivery_type: deliveryType,
        delivery_config: deliveryConfig || undefined,
        highlights: highlights.filter((h) => h.title?.trim()),
        specs: specs.filter((s) => s.label?.trim() && s.value?.trim()),
        faqs: faqs.filter((f) => f.question?.trim() && f.answer?.trim()),
      })
      setSnackSeverity('success')
      setSnackMessage('Product created successfully')
      setSnackOpen(true)
      void router.push(`/products/${data.slug}`)
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  return (
    <div className="container mx-auto flex w-full flex-col gap-6 py-8 px-4">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/15 via-card to-card p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-sky-500/10" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 text-sky-600">
            <PackagePlus className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              Create New Product
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              You can modify it after the product is created
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <CreateImportPanel
            showImport={showImport}
            onToggle={() => setShowImport(!showImport)}
            importText={importText}
            onImportTextChange={setImportText}
            parsing={parsing}
            onParse={() => parseAndFill(importText)}
            onImportFile={handleImportFile}
            onClear={() => setImportText('')}
          />

          <CreateAIAssist
            productType={productType}
            isPromote={isPromote}
            website={website}
            title={title}
            description={description}
            tags={tags}
            onNotify={(msg, sev) => (sev === 'error' ? showError(msg) : showSuccess(msg))}
            onApply={(draft) => {
              if (draft.title) setTitle(draft.title)
              if (draft.slug) setSlug(draft.slug)
              if (draft.vendor) setVendor(draft.vendor)
              if (draft.tags) setTags(draft.tags)
              if (draft.description) setDescription(draft.description)
              if (draft.planImageCaption) setPlanImageCaption(draft.planImageCaption)
              if (draft.highlights) setHighlights(draft.highlights)
              if (draft.specs) setSpecs(draft.specs)
              if (draft.faqs) setFaqs(draft.faqs)
              if (draft.productType) {
                const matched = Object.values(PRODUCT_TYPE).find(
                  (v) => String(v).toLowerCase() === draft.productType!.toLowerCase()
                )
                if (matched) setProductType(matched as string)
              }
            }}
          />

          <CreateDetailsCard
            title={title}
            slug={slug}
            vendor={vendor}
            productType={productType}
            tags={tags}
            description={description}
            website={website}
            video={video}
            isPromote={isPromote}
            planImage={planImage}
            planImageCaption={planImageCaption}
            planImageWebsite={planImageWebsite}
            uploadingPlan={uploadingPlan}
            onTitleChange={setTitle}
            onSlugChange={setSlug}
            onVendorChange={setVendor}
            onProductTypeChange={setProductType}
            onTagsChange={setTags}
            onDescriptionChange={setDescription}
            onWebsiteChange={setWebsite}
            onVideoChange={setVideo}
            onPromoteChange={setIsPromote}
            onPlanImageChange={setPlanImage}
            onPlanImageCaptionChange={setPlanImageCaption}
            onPlanImageWebsiteChange={setPlanImageWebsite}
            onUploadPlanImage={uploadPlanImage}
          />

          <DeliveryConfigCard
            deliveryMode={deliveryMode}
            deliveryType={deliveryType}
            deliveryConfig={deliveryConfig}
            onChangeMode={setDeliveryMode}
            onChangeType={setDeliveryType}
            onChangeConfig={setDeliveryConfig}
            onNotify={(msg, sev) => (sev === 'error' ? showError(msg) : showSuccess(msg))}
          />

          <CreateOptionsCard
            options={options}
            onAdd={addOption}
            onRemove={removeOption}
            onUpdate={updateOption}
          />

          <Card className="rounded-2xl border-border bg-card">
            <CardContent className="p-6 flex flex-col gap-4">
              <div>
                <h2 className="font-semibold text-base">
                  Product Images <span className="text-red-500">*</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Max 3MB · JPG / PNG / GIF / WebP
                </p>
              </div>

              <ProductImageGrid
                imageList={imageList}
                uploading={uploading}
                onUpload={uploadFile}
                onRemove={removeImage}
                onClear={() => setImageList([])}
              />
            </CardContent>
          </Card>

          <Button
            className="h-12 rounded-xl text-base bg-sky-500 hover:bg-sky-600 text-white font-semibold gap-2"
            onClick={onClickCreateProduct}
            disabled={createProduct.isPending}
          >
            {createProduct.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <PackagePlus className="h-5 w-5" />
            )}
            {createProduct.isPending ? 'Creating…' : 'Create Product'}
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          <CreatePreview
            title={title}
            vendor={vendor}
            tags={tags}
            description={description}
            productType={productType}
            imageList={imageList}
          />
        </div>
      </div>
    </div>
  )
}

export default Create
