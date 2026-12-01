import { useRouter } from 'next/router'
import { useSnackPresistStore } from '@/lib'
import { useEffect, useState } from 'react'
import { uploadFiles } from '@/utils/upload'
import { useProductStory, useSaveProductStory } from '@/hooks/queries/useProductStory'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Trash2, Save, Settings, Image as ImageIcon, ImagePlus } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { isValidProductSlug, normalizeProductSlug } from '@/utils/productForm'

interface Props {
  productId: number
  onSaved?: () => void | Promise<void>
}

const statusConfig: Record<string, { label: string; className: string }> = {
  active: { label: 'Active', className: 'bg-green-100 text-green-700 border-green-200' },
  archived: { label: 'Archived', className: 'bg-blue-100 text-blue-700 border-blue-200' },
  draft: { label: 'Draft', className: 'bg-amber-100 text-amber-700 border-amber-200' },
}

const ProductStory = ({ productId, onSaved }: Props) => {
  const saveStory = useSaveProductStory(productId)
  const storyQuery = useProductStory(productId, !!productId)
  const router = useRouter()

  const [slug, setSlug] = useState('')
  const [title, setTitle] = useState('')
  const [subTitle, setSubTitle] = useState('')
  const [description, setDescription] = useState('')
  const [coverImage, setCoverImage] = useState('')
  const [coverImageCaption, setCoverImageCaption] = useState('')
  const [storyStatus, setStoryStatus] = useState('draft')
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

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
  const resetForm = () => {
    setSlug('')
    setTitle('')
    setSubTitle('')
    setDescription('')
    setCoverImage('')
    setCoverImageCaption('')
    setStoryStatus('draft')
  }

  useEffect(() => {
    if (storyQuery.isError) {
      showError((storyQuery.error as Error)?.message || 'Something went wrong. Please try again.')
      return
    }
    if (!storyQuery.isSuccess) return
    const d = storyQuery.data
    if (!d) {
      resetForm()
      return
    }
    setSlug(d.slug ?? '')
    setTitle(d.title ?? '')
    setSubTitle(d.sub_title ?? '')
    setDescription(d.body_html ?? '')
    setCoverImage(d.cover_image ?? '')
    setCoverImageCaption(d.cover_image_caption ?? '')
    setStoryStatus(d.story_status ?? 'draft')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyQuery.isSuccess, storyQuery.isError, storyQuery.data, storyQuery.error])

  const MAX_SIZE = 1 * 1024 * 1024
  const ACCEPT_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']

  const uploadFile = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return showError('No file selected')

    if (!ACCEPT_TYPES.includes(file.type)) return showError('Unsupported file type')
    if (file.size > MAX_SIZE) return showError('File exceeds 1MB')

    setUploading(true)
    try {
      const urls = await uploadFiles([file])
      if (urls[0]) {
        setCoverImage(urls[0])
        showSuccess('Image uploaded')
      } else {
        showError('Upload failed. Please try again.')
      }
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    } finally {
      setUploading(false)
    }
  }

  const onClickRemoveCoverImage = () => {
    setCoverImage('')
  }

  const onClickUpdateProductStory = async (status?: string) => {
    if (!title.trim()) return showError('Please enter a title')
    if (!slug.trim()) return showError('Please enter a story URL (slug)')
    if (!isValidProductSlug(slug)) {
      return showError('Slug must use lowercase letters, numbers, and hyphens (e.g. my-story)')
    }
    if (!subTitle.trim()) return showError('Please enter a subtitle')
    if (!description.trim()) return showError('Please enter a description')
    if (!coverImage) return showError('Please add a cover image')
    if (!coverImageCaption.trim()) return showError('Please enter a cover image caption')

    const lowerSlug = normalizeProductSlug(slug)
    setSaving(true)
    try {
      await saveStory.mutateAsync({
        product_id: productId,
        slug: lowerSlug,
        title: title.trim(),
        sub_title: subTitle.trim(),
        body_html: description.trim(),
        cover_image: coverImage,
        cover_image_caption: coverImageCaption.trim(),
        story_status: status || storyStatus,
      })
      await Promise.all([storyQuery.refetch(), onSaved?.()])
      showSuccess('Updated successfully')
    } catch (e) {
      showError(getErrorMessage(e, 'Something went wrong. Please try again.'))
    } finally {
      setSaving(false)
    }
  }

  const currentStatus = statusConfig[storyStatus] ?? statusConfig.draft

  return (
    <div className="flex flex-col gap-4 py-4">
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-sky-50 flex items-center justify-center">
                <Settings className="h-4 w-4 text-sky-500" />
              </div>
              <h3 className="font-semibold">Story Info</h3>
            </div>
            <div className="flex items-center gap-2">
              {storyStatus === 'active' && (
                <Button
                  size="sm"
                  className="h-9 bg-green-500 hover:bg-green-600 text-white gap-1.5"
                  onClick={() => (void router.push(`/story/${slug}`))}
                >
                  See Website
                </Button>
              )}
              <Button
                className="h-9 bg-sky-500 hover:bg-sky-600 text-white gap-1.5"
                onClick={() => {
                  onClickUpdateProductStory()
                }}
                disabled={saving}
              >
                <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status</span>
              <span
                className={cn(
                  'text-xs font-semibold px-2.5 py-1 rounded-full border',
                  currentStatus.className
                )}
              >
                {currentStatus.label}
              </span>
            </div>
            <div className="flex gap-2">
              {storyStatus !== 'active' && (
                <Button
                  size="sm"
                  className="h-8 bg-green-500 hover:bg-green-600 text-white text-xs"
                  onClick={() => onClickUpdateProductStory('active')}
                >
                  Active
                </Button>
              )}
              {storyStatus !== 'archived' && (
                <Button
                  size="sm"
                  className="h-8 bg-blue-500 hover:bg-blue-600 text-white text-xs"
                  onClick={() => onClickUpdateProductStory('archived')}
                >
                  Archived
                </Button>
              )}
              {storyStatus !== 'draft' && (
                <Button
                  size="sm"
                  className="h-8 bg-amber-500 hover:bg-amber-600 text-white text-xs"
                  onClick={() => onClickUpdateProductStory('draft')}
                >
                  Draft
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>
                Title <span className="text-red-500">*</span>
              </Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Story title"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>
                Slug <span className="text-red-500">*</span>
              </Label>
              <Input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="my-story-url"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>
              Sub Title <span className="text-red-500">*</span>
            </Label>
            <Input
              value={subTitle}
              onChange={(e) => setSubTitle(e.target.value)}
              placeholder="Story Sub Title"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>
              Description (supports HTML) <span className="text-red-500">*</span>
            </Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a detailed description..."
              className="min-h-32 resize-y"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-orange-50 flex items-center justify-center">
              <ImageIcon className="h-4 w-4 text-orange-500" />
            </div>
            <div>
              <h3 className="font-semibold">
                Cover Image <span className="text-red-500">*</span>
              </h3>
              <p className="text-xs text-muted-foreground">Max 1MB · JPG / PNG / GIF / WebP</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {coverImage ? (
              <div className="relative group aspect-square rounded-xl overflow-hidden border">
                <RemoteImage
                  src={GetAbosolutePathByRelative(coverImage)}
                  alt="Story cover"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove cover image"
                  onClick={onClickRemoveCoverImage}
                  className="absolute top-1.5 right-1.5 h-7 w-7 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <label
                className={cn(
                  'aspect-square rounded-xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center cursor-pointer transition-colors',
                  uploading ? 'border-sky-300 bg-sky-50' : 'hover:border-sky-300 hover:bg-sky-50'
                )}
              >
                <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <ImagePlus className="h-6 w-6 text-gray-400" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">
                    {uploading ? 'Uploading...' : 'Click to upload image'}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">Only one image</p>
                </div>
                <input
                  type="file"
                  accept={ACCEPT_TYPES.join(',')}
                  className="sr-only"
                  disabled={uploading}
                  onChange={(e) => {
                    uploadFile(e.target.files)
                    e.target.value = ''
                  }}
                />
              </label>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>
              Cover Image Caption <span className="text-red-500">*</span>
            </Label>
            <Input
              value={coverImageCaption}
              onChange={(e) => setCoverImageCaption(e.target.value)}
              placeholder="caption of your story cover image"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ProductStory
