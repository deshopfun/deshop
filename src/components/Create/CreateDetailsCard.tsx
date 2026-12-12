import { PRODUCT_TYPE } from '@/packages/constants'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import SwitchRow from '../Switch/SwitchRow'
import { ImagePlus, Trash2 } from 'lucide-react'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { PLAN_MAX_SIZE, ACCEPT_TYPES } from '@/components/Product/ProductFormParts'
import PromoteListingGuide from './PromoteListingGuide'

type Props = {
  title: string
  slug: string
  vendor: string
  productType: string
  tags: string
  description: string
  website: string
  video: string
  isPromote: boolean
  planImage: string
  planImageCaption: string
  planImageWebsite: string
  uploadingPlan: boolean
  onTitleChange: (v: string) => void
  onSlugChange: (v: string) => void
  onVendorChange: (v: string) => void
  onProductTypeChange: (v: string) => void
  onTagsChange: (v: string) => void
  onDescriptionChange: (v: string) => void
  onWebsiteChange: (v: string) => void
  onVideoChange: (v: string) => void
  onPromoteChange: (v: boolean) => void
  onPlanImageChange: (v: string) => void
  onPlanImageCaptionChange: (v: string) => void
  onPlanImageWebsiteChange: (v: string) => void
  onUploadPlanImage: (files: FileList | null) => void
}

export default function CreateDetailsCard({
  title,
  slug,
  vendor,
  productType,
  tags,
  description,
  website,
  video,
  isPromote,
  planImage,
  planImageCaption,
  planImageWebsite,
  uploadingPlan,
  onTitleChange,
  onSlugChange,
  onVendorChange,
  onProductTypeChange,
  onTagsChange,
  onDescriptionChange,
  onWebsiteChange,
  onVideoChange,
  onPromoteChange,
  onPlanImageChange,
  onPlanImageCaptionChange,
  onPlanImageWebsiteChange,
  onUploadPlanImage,
}: Props) {
  return (
    <Card className="rounded-2xl border-border bg-card">
      <CardContent className="flex flex-col gap-4 p-6">
        <h2 className="text-base font-semibold">Product Details</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label>
              Title <span className="text-red-500">*</span>
            </Label>
            <Input
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Title your product"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>
              Slug <span className="text-red-500">*</span>
            </Label>
            <Input
              value={slug}
              onChange={(e) => onSlugChange(e.target.value)}
              placeholder="my-product-url"
            />
            <p className="text-[11px] text-muted-foreground">
              Lowercase letters, numbers, and hyphens only
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Vendor</Label>
            <Input
              value={vendor}
              onChange={(e) => onVendorChange(e.target.value)}
              placeholder="Product vendor name"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>
            Type <span className="text-red-500">*</span>
          </Label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PRODUCT_TYPE).map(([key, val]) => (
              <button
                key={key}
                type="button"
                onClick={() => onProductTypeChange(val as string)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm transition-all duration-150',
                  productType === val
                    ? 'border-sky-500 bg-sky-500 text-white'
                    : 'border-border text-muted-foreground hover:border-sky-500/40 hover:text-sky-600'
                )}
              >
                {val as string}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>
            Tags <span className="text-red-500">*</span>
          </Label>
          <Input
            value={tags}
            onChange={(e) => onTagsChange(e.target.value)}
            placeholder="Separate with commas: apple,nike,ai"
          />
          {tags ? (
            <div className="mt-1 flex flex-wrap gap-1">
              {tags
                .split(',')
                .filter(Boolean)
                .map((tag, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {tag.trim()}
                  </Badge>
                ))}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Website</Label>
            <Input
              value={website}
              onChange={(e) => onWebsiteChange(e.target.value)}
              placeholder="https://…"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Video URL</Label>
            <Input
              value={video}
              onChange={(e) => onVideoChange(e.target.value)}
              placeholder="https://…"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label>
            Description (supports HTML) <span className="text-red-500">*</span>
          </Label>
          <Textarea
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Write a detailed description..."
            className="min-h-32 resize-y"
          />
        </div>

        <div className="flex flex-col gap-3">
          <SwitchRow
            label="Promote / Featured"
            desc="Comparison & SEO listing — hides checkout; shows pricing + official CTAs"
            checked={isPromote}
            onCheckedChange={onPromoteChange}
          />
          {isPromote ? <PromoteListingGuide productType={productType} /> : null}
        </div>

        <div className="border-t border-dashed pt-4">
          <div className="mb-3">
            <h3 className="text-sm font-semibold">
              Plan / pricing image {isPromote ? <span className="text-red-500">*</span> : '(optional)'}
            </h3>
            <p className="text-xs text-muted-foreground">
              Max {Math.round(PLAN_MAX_SIZE / (1024 * 1024))}MB · JPG / PNG / GIF / WebP — editable later
              in Product editor. Caption should include a verify date.
            </p>
          </div>
          {planImage ? (
            <div className="relative mb-3 max-w-md overflow-hidden rounded-xl border">
              <RemoteImage
                src={GetAbosolutePathByRelative(planImage)}
                alt="Plan"
                width={800}
                height={450}
                className="h-auto w-full object-contain"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="absolute right-2 top-2 h-8 gap-1 bg-card/90"
                onClick={() => onPlanImageChange('')}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            </div>
          ) : (
            <label
              className={cn(
                'mb-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed py-8 transition-colors',
                uploadingPlan
                  ? 'border-sky-300 bg-sky-50'
                  : 'border-border hover:border-sky-300 hover:bg-sky-50'
              )}
            >
              <ImagePlus className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                {uploadingPlan ? 'Uploading…' : 'Upload plan image'}
              </span>
              <input
                type="file"
                accept={ACCEPT_TYPES.join(',')}
                className="sr-only"
                onChange={(e) => onUploadPlanImage(e.target.files)}
              />
            </label>
          )}
          {planImage ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label>Pricing caption</Label>
                <Input
                  value={planImageCaption}
                  onChange={(e) => onPlanImageCaptionChange(e.target.value)}
                  placeholder="e.g. Pricing summary · verified 2026-12-13"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Pricing / signup URL</Label>
                <Input
                  value={planImageWebsite}
                  onChange={(e) => onPlanImageWebsiteChange(e.target.value)}
                  placeholder="https://…/pricing"
                />
              </div>
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  )
}
