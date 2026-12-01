import { useSnackPresistStore } from '@/lib'
import { CURRENCYS, WEIGHT_UNIT_TYPE } from '@/packages/constants'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ProductOptionType } from '@/utils/types'
import { uploadFiles } from '@/utils/upload'
import {
  useDeleteProductVariant,
  useProductVariant,
  useProductVariantList,
  useSaveProductVariant,
} from '@/hooks/queries/useProductVariant'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  ImagePlus,
  Trash2,
  Save,
  Package,
  SlidersHorizontal,
  Layers,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import SwitchRow from '../Switch/SwitchRow'
import CurrencyInput from '../Input/CurrencyInput'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { ACCEPT_TYPES, MAX_SIZE } from './ProductFormParts'
import { useOwnerEdit } from './OwnerEditContext'

interface Props {
  productId: number
  options?: ProductOptionType[]
  currency: string
  onSaved?: () => void | Promise<void>
}

function cartesianOptions(options: ProductOptionType[]): string[] {
  if (!options.length) return []
  const valueSets = options.map((o) =>
    o.value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
  )
  return valueSets.reduce<string[]>(
    (acc, values) => {
      if (!acc.length) return values
      const next: string[] = []
      for (const a of acc) {
        for (const v of values) next.push(`${a},${v}`)
      }
      return next
    },
    [] as string[]
  )
}

const ProductVariant = (props: Props) => {
  const saveVariant = useSaveProductVariant()
  const deleteVariant = useDeleteProductVariant()
  const { openEdit } = useOwnerEdit()
  const [currency, setCurrency] = useState('')
  const [title, setTitle] = useState('')
  const [image, setImage] = useState('')
  const [barcode, setBarcode] = useState('')
  const [compareAtPrice, setCompareAtPrice] = useState('')
  const [inventoryPolicy, setInventoryPolicy] = useState(false)
  const [isVirtual, setIsVirtual] = useState(true)
  const [inventoryQuantity, setInventoryQuantity] = useState('')
  const [price, setPrice] = useState('')
  const [position, setPosition] = useState('')
  const [sku, setSku] = useState('')
  const [tax, setTax] = useState('')
  const [taxable, setTaxable] = useState(false)
  const [discounts, setDiscounts] = useState('')
  const [tip, setTip] = useState('')
  const [weight, setWeight] = useState('')
  const [weightUnit, setWeightUnit] = useState(WEIGHT_UNIT_TYPE.KG)
  const [options, setOptions] = useState<ProductOptionType[]>([])
  const [optionOneValue, setOptionOneValue] = useState('')
  const [optionTwoValue, setOptionTwoValue] = useState('')
  const [optionThreeValue, setOptionThreeValue] = useState('')
  const [uploading, setUploading] = useState(false)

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
  const currencyCode = CURRENCYS.find((c) => c.name === currency)?.code ?? ''

  const optionValues = (opt?: ProductOptionType) =>
    (opt?.value ?? '')
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)

  const pickStableValue = (prev: string, next: string[]) =>
    next.includes(prev) ? prev : (next[0] || '')

  // Only react to options/currency content — not every parent re-render (e.g. snack after save error).
  const optionsKey = useMemo(
    () =>
      JSON.stringify(
        (props.options ?? []).map((o) => ({ name: o.name ?? '', value: o.value ?? '' }))
      ),
    [props.options]
  )

  useEffect(() => {
    const next = props.options ?? []
    setOptions(next)
    setCurrency(props.currency)
    setOptionOneValue((prev) => pickStableValue(prev, optionValues(next[0])))
    setOptionTwoValue((prev) => pickStableValue(prev, optionValues(next[1])))
    setOptionThreeValue((prev) => pickStableValue(prev, optionValues(next[2])))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [optionsKey, props.currency])

  const selectedOption = useMemo(() => {
    switch (options.length) {
      case 3:
        return optionOneValue && optionTwoValue && optionThreeValue
          ? `${optionOneValue},${optionTwoValue},${optionThreeValue}`
          : ''
      case 2:
        return optionOneValue && optionTwoValue ? `${optionOneValue},${optionTwoValue}` : ''
      case 1:
        return optionOneValue || ''
      default:
        return ''
    }
  }, [options.length, optionOneValue, optionTwoValue, optionThreeValue])

  const variantQuery = useProductVariant(props.productId, selectedOption, !!selectedOption)
  const listQuery = useProductVariantList(props.productId, !!props.productId)
  const configured = listQuery.data ?? []
  const allCombos = useMemo(() => cartesianOptions(options), [options])
  const configuredSet = useMemo(
    () => new Set(configured.map((v) => v.option)),
    [configured]
  )

  /** Which option combo the form fields were last loaded for — avoids wiping dirty edits on refetch. */
  const hydratedOptionRef = useRef<string | null>(null)

  const resetForm = () => {
    setTitle('')
    setImage('')
    setBarcode('')
    setCompareAtPrice('')
    setInventoryPolicy(false)
    setIsVirtual(true)
    setInventoryQuantity('')
    setPrice('')
    setPosition('')
    setSku('')
    setTax('')
    setTaxable(false)
    setDiscounts('')
    setTip('')
    setWeight('')
    setWeightUnit(WEIGHT_UNIT_TYPE.KG)
  }

  const applyVariantToForm = (d: NonNullable<typeof variantQuery.data>) => {
    setTitle(d.title)
    setImage(d.image)
    setBarcode(d.barcode)
    setCompareAtPrice(d.compare_at_price)
    setInventoryPolicy(d.inventory_policy === 'true')
    setIsVirtual(d.is_virtual === 'true')
    setInventoryQuantity(String(d.inventory_quantity ?? ''))
    setPrice(d.price)
    setPosition(String(d.position ?? ''))
    setSku(d.sku)
    setTax(d.tax)
    setTaxable(d.taxable === 'true')
    setDiscounts(d.discounts)
    setTip(d.tip)
    setWeight(d.weight && d.weight !== '0' ? d.weight : '')
    setWeightUnit(d.weight_unit || WEIGHT_UNIT_TYPE.KG)
  }

  // When the selected combination changes, allow a fresh hydrate (do not keep previous combo's fields).
  useEffect(() => {
    hydratedOptionRef.current = null
  }, [selectedOption])

  useEffect(() => {
    if (!selectedOption) return
    // Keep in-progress edits if we already hydrated this combination (e.g. after a failed save / window focus refetch).
    if (hydratedOptionRef.current === selectedOption) return

    if (variantQuery.isError) {
      hydratedOptionRef.current = selectedOption
      resetForm()
      showError((variantQuery.error as Error)?.message || 'Something went wrong. Please try again.')
      return
    }
    if (variantQuery.isPending) return
    if (!variantQuery.isFetched) return

    hydratedOptionRef.current = selectedOption
    const d = variantQuery.data
    if (!d) {
      resetForm()
      return
    }
    applyVariantToForm(d)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedOption,
    variantQuery.isPending,
    variantQuery.isFetched,
    variantQuery.isError,
    variantQuery.data,
    variantQuery.error,
  ])

  const selectOptionCombo = (combo: string) => {
    const parts = combo.split(',')
    if (parts[0]) setOptionOneValue(parts[0])
    if (parts[1]) setOptionTwoValue(parts[1])
    if (parts[2]) setOptionThreeValue(parts[2])
  }

  const uploadFile = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return showError('No file selected')
    if (!ACCEPT_TYPES.includes(file.type)) return showError('Unsupported file type')
    if (file.size > MAX_SIZE) return showError('File exceeds 3MB')
    setUploading(true)
    try {
      const urls = await uploadFiles([file])
      if (urls[0]) setImage(urls[0])
      else showError('Upload failed. Please try again.')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    } finally {
      setUploading(false)
    }
  }

  const onClickUpdateProductVariant = async () => {
    if (!image) return showError('Please upload a variant image')
    if (!title.trim()) return showError('Please enter a title')
    if (!position || parseInt(position, 10) <= 0) return showError('Position must be greater than 0')
    if (!price || Number(price) <= 0) return showError('Price must be greater than 0')
    if (compareAtPrice) {
      if (Number(compareAtPrice) < 0) return showError('Please enter a valid compare-at price')
      if (Number(compareAtPrice) > 0 && Number(compareAtPrice) < Number(price)) {
        return showError('Compare-at price must be greater than or equal to the selling price')
      }
    }
    if (tip && Number(tip) < 0) return showError('Please enter a valid tip amount')
    if (discounts && Number(discounts) < 0) return showError('Please enter a valid discount')
    if (discounts && Number(discounts) > Number(price))
      return showError('Discounts cannot exceed price')
    if (
      inventoryQuantity === '' ||
      Number.isNaN(Number(inventoryQuantity)) ||
      parseInt(inventoryQuantity, 10) < 0
    )
      return showError('Please enter a valid inventory quantity (0 or more)')
    if (taxable && (!tax || Number(tax) <= 0)) return showError('Please enter a tax amount greater than 0')
    if (!isVirtual && weight && Number(weight) < 0) return showError('Please enter a valid weight')
    if (!selectedOption) return showError('Please select a product option')

    try {
      await saveVariant.mutateAsync({
        product_id: props.productId,
        image,
        position: parseInt(position, 10),
        title: title.trim(),
        price,
        compare_at_price: compareAtPrice,
        tip,
        discounts,
        barcode: barcode.trim(),
        inventory_quantity: parseInt(inventoryQuantity, 10),
        sku: sku.trim(),
        inventory_policy: inventoryPolicy ? 'true' : 'false',
        is_virtual: isVirtual ? 'true' : 'false',
        taxable: taxable ? 'true' : 'false',
        tax: taxable ? tax : undefined,
        option: selectedOption,
        weight: !isVirtual && weight ? weight : undefined,
        weight_unit: !isVirtual && weight ? weightUnit : undefined,
      })
      // Keep local form; only refresh lists. Do not re-hydrate from server (would fight dirty→saved state).
      hydratedOptionRef.current = selectedOption
      await Promise.all([listQuery.refetch(), props.onSaved?.()])
      showSuccess('Updated successfully')
    } catch (e) {
      // Leave form intact so the user can fix and retry.
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    }
  }

  const onClickDelete = async () => {
    if (!selectedOption) return
    if (!configuredSet.has(selectedOption)) return showError('This combination is not saved yet')
    try {
      await deleteVariant.mutateAsync({
        product_id: props.productId,
        option: selectedOption,
      })
      resetForm()
      hydratedOptionRef.current = selectedOption
      await Promise.all([listQuery.refetch(), props.onSaved?.()])
      showSuccess('Variant deleted')
    } catch (e) {
      showError(getErrorMessage(e, 'Could not delete variant'))
    }
  }

  if (options.length === 0) {
    return (
      <div id="edit-variants" className="flex flex-col gap-4 py-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-50">
              <Layers className="h-6 w-6 text-purple-500" />
            </div>
            <h3 className="font-semibold">Add product options first</h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Variants are built from options like Size or Plan. Configure options on the Product
              tab, then return here to set price and inventory for each combination.
            </p>
            <Button
              className="mt-1 h-9 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
              onClick={() => openEdit('options')}
            >
              Edit options
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div id="edit-variants" className="flex flex-col gap-4 py-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col gap-3 p-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50">
                <Package className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-semibold">Configured variants</h3>
                <p className="text-xs text-muted-foreground">
                  {configured.length}/{allCombos.length || '—'} combinations saved
                </p>
              </div>
            </div>
          </div>
          {allCombos.length === 0 ? (
            <p className="text-sm text-muted-foreground">No option values yet.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {allCombos.map((combo) => {
                const done = configuredSet.has(combo)
                const active = combo === selectedOption
                return (
                  <button
                    key={combo}
                    type="button"
                    onClick={() => selectOptionCombo(combo)}
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                      active
                        ? 'border-sky-500 bg-sky-500 text-white'
                        : done
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700'
                          : 'border-dashed border-border text-muted-foreground hover:border-sky-500/40'
                    )}
                  >
                    {combo}
                    {done ? ' · saved' : ' · missing'}
                  </button>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col gap-5 p-6">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50">
              <SlidersHorizontal className="h-4 w-4 text-purple-500" />
            </div>
            <h3 className="font-semibold">Select variant</h3>
          </div>

          {options.map((item, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Label className="text-sm">{item.name}</Label>
              <div className="flex flex-wrap gap-2">
                {item.value.split(',').map((raw, vi) => {
                  const val = raw.trim()
                  if (!val) return null
                  const isSelected =
                    (index === 0 && val === optionOneValue) ||
                    (index === 1 && val === optionTwoValue) ||
                    (index === 2 && val === optionThreeValue)
                  return (
                    <button
                      key={vi}
                      type="button"
                      onClick={() => {
                        if (index === 0) setOptionOneValue(val)
                        else if (index === 1) setOptionTwoValue(val)
                        else setOptionThreeValue(val)
                      }}
                      className={cn(
                        'rounded-full border px-4 py-1.5 text-sm transition-all duration-150',
                        isSelected
                          ? 'border-sky-500 bg-sky-500 text-white'
                          : 'border-border text-muted-foreground hover:border-sky-500/40 hover:text-sky-500'
                      )}
                    >
                      {val}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="flex flex-col gap-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50">
                <Package className="h-4 w-4 text-sky-500" />
              </div>
              <div>
                <h3 className="font-semibold">Variant details</h3>
                {selectedOption ? (
                  <p className="text-xs text-muted-foreground font-mono">{selectedOption}</p>
                ) : null}
              </div>
            </div>
            <div className="flex gap-2">
              {configuredSet.has(selectedOption) ? (
                <Button
                  variant="outline"
                  className="h-9 gap-1.5 rounded-xl text-red-500 hover:text-red-600"
                  onClick={() => void onClickDelete()}
                  disabled={deleteVariant.isPending || !selectedOption}
                >
                  {deleteVariant.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  Delete
                </Button>
              ) : null}
              <Button
                className="h-9 gap-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600"
                onClick={() => void onClickUpdateProductVariant()}
                disabled={saveVariant.isPending}
              >
                {saveVariant.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label>
                Variant Image <span className="text-red-500">*</span>
              </Label>
              {image ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 gap-1 text-red-500 hover:bg-red-50"
                  onClick={() => setImage('')}
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </Button>
              ) : null}
            </div>
            {image ? (
              <div className="relative h-32 w-32 overflow-hidden rounded-xl border">
                <RemoteImage
                  src={GetAbosolutePathByRelative(image)}
                  alt="variant"
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </div>
            ) : (
              <label
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 transition-colors',
                  uploading
                    ? 'border-sky-300 bg-sky-50'
                    : 'border-border hover:border-sky-300 hover:bg-sky-50'
                )}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <ImagePlus className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  {uploading ? 'Uploading...' : 'Click to upload · Max 3MB · JPG / PNG / GIF / WebP'}
                </p>
                <input
                  type="file"
                  accept={ACCEPT_TYPES.join(',')}
                  className="sr-only"
                  onChange={(e) => void uploadFile(e.target.files)}
                />
              </label>
            )}
          </div>

          <div className="border-t border-dashed" />

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Variant title"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                Position <span className="text-red-500">*</span>
              </Label>
              <Input
                type="number"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder="Display order"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>SKU</Label>
              <Input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Stock keeping unit"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Barcode</Label>
              <Input
                value={barcode}
                onChange={(e) => setBarcode(e.target.value)}
                placeholder="UPC, ISBN, etc."
              />
            </div>
          </div>

          <div className="border-t border-dashed" />

          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Pricing
          </h4>
          <div className="grid grid-cols-2 gap-4">
            <CurrencyInput
              label="Price *"
              value={price}
              onChange={setPrice}
              placeholder="0.00"
              currencyCode={currencyCode}
            />
            <CurrencyInput
              label="Compare at Price"
              desc="List / original price (must be ≥ selling price)"
              value={compareAtPrice}
              onChange={setCompareAtPrice}
              placeholder="0.00"
              currencyCode={currencyCode}
            />
            <CurrencyInput
              label="Tip"
              value={tip}
              onChange={setTip}
              placeholder="0.00"
              currencyCode={currencyCode}
            />
            <CurrencyInput
              label="Discounts"
              value={discounts}
              onChange={setDiscounts}
              placeholder="0.00"
              currencyCode={currencyCode}
            />
          </div>

          <div className="border-t border-dashed" />

          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Inventory
          </h4>
          <div className="flex flex-col gap-1.5">
            <Label>
              Inventory Quantity <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              value={inventoryQuantity}
              onChange={(e) => setInventoryQuantity(e.target.value)}
              placeholder="Available stock"
            />
          </div>

          <div className="border-t border-dashed" />

          <h4 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Settings
          </h4>
          <div className="flex flex-col">
            <SwitchRow
              label="Virtual"
              desc="Digital goods skip physical weight"
              checked={isVirtual}
              onCheckedChange={setIsVirtual}
            />
            {!isVirtual ? (
              <div className="grid grid-cols-2 gap-4 py-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Weight</Label>
                  <Input
                    type="number"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    placeholder="0"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Weight unit</Label>
                  <select
                    className="h-9 rounded-lg border border-border bg-background px-3 text-sm"
                    value={weightUnit}
                    onChange={(e) => setWeightUnit(e.target.value)}
                  >
                    {Object.values(WEIGHT_UNIT_TYPE).map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : null}
            <SwitchRow
              label="Taxable"
              desc="Charge tax when this variant is sold"
              checked={taxable}
              onCheckedChange={setTaxable}
            />
            {taxable ? (
              <div className="py-3">
                <CurrencyInput
                  label="Tax Amount *"
                  value={tax}
                  onChange={setTax}
                  placeholder="0.00"
                  currencyCode={currencyCode}
                />
              </div>
            ) : null}
            <SwitchRow
              label="Allow Overselling"
              desc="Let buyers order even when out of stock"
              checked={inventoryPolicy}
              onCheckedChange={setInventoryPolicy}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProductVariant
