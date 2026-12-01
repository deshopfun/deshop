import { Button } from '@/components/ui/button'
import RemoteImage from '@/components/Image/RemoteImage'
import { GetAbosolutePathByRelative } from '@/utils/image'
import { cn } from '@/lib/utils'
import { ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { ACCEPT_TYPES } from './ProductFormParts'

type Props = {
  imageList: string[]
  uploading: boolean
  onUpload: (files: FileList | null) => void
  onRemove: (index: number) => void
  onClear: () => void
}

function FilePickerInput({
  disabled,
  onUpload,
}: {
  disabled?: boolean
  onUpload: (files: FileList | null) => void
}) {
  return (
    <input
      type="file"
      // Cover the whole drop zone — sr-only absolute inputs break inside overflow/dialog.
      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
      multiple
      accept={ACCEPT_TYPES.join(',')}
      disabled={disabled}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => {
        const files = e.target.files
        // Cancelled picker → empty FileList; never treat as an error.
        if (files && files.length > 0) onUpload(files)
        e.target.value = ''
      }}
    />
  )
}

export default function ProductImageGrid({
  imageList,
  uploading,
  onUpload,
  onRemove,
  onClear,
}: Props) {
  return (
    <>
      {imageList.length > 0 && (
        <div className="flex justify-end -mt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 text-destructive hover:text-destructive hover:bg-destructive/10 gap-1.5"
            onClick={onClear}
          >
            <Trash2 className="h-4 w-4" /> Clear all
          </Button>
        </div>
      )}

      {imageList.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {imageList.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-border"
            >
              <RemoteImage
                src={GetAbosolutePathByRelative(src)}
                alt="product"
                fill
                sizes="200px"
                className="object-cover"
              />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => onRemove(i)}
                className="absolute top-1.5 right-1.5 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition hover:bg-red-500 group-hover:opacity-100 focus:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <div
            className={cn(
              'relative aspect-square rounded-xl border-2 border-dashed flex flex-col items-center justify-center transition-colors',
              uploading
                ? 'border-sky-500/40 bg-sky-500/10'
                : 'border-border hover:border-sky-500/40 hover:bg-sky-500/5'
            )}
          >
            <Plus className="h-6 w-6 text-muted-foreground" />
            <span className="mt-1 text-xs text-muted-foreground">
              {uploading ? 'Uploading...' : 'Add more'}
            </span>
            <FilePickerInput disabled={uploading} onUpload={onUpload} />
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-12 transition-colors',
            uploading
              ? 'border-sky-500/40 bg-sky-500/10'
              : 'border-border hover:border-sky-500/40 hover:bg-sky-500/5'
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
            <ImagePlus className="h-6 w-6 text-muted-foreground" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-foreground">
              {uploading ? 'Uploading...' : 'Click to upload images'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">JPG / PNG / GIF / WebP · max 3MB</p>
          </div>
          <FilePickerInput disabled={uploading} onUpload={onUpload} />
        </div>
      )}
    </>
  )
}
