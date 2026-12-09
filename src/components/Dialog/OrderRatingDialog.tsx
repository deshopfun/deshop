import { useEffect, useMemo, useState } from 'react'
import { RatingType } from '@/utils/types'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Star, Calendar, Pencil, Trash2, X, Image as ImageIcon } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useUpdateProductRating } from '@/hooks/queries/useProductRating'
import { uploadFiles } from '@/utils/upload'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { cn } from '@/lib/utils'

const EDIT_WINDOW_MS = 14 * 24 * 60 * 60 * 1000

interface DialogType {
  ratings: RatingType[]
  openDialog: boolean
  handleCloseDialog: () => Promise<void>
}

type Draft = {
  rating_number: number
  rating_body: string
  rating_image: string
  clear_image: boolean
}

function canEditRating(rating: RatingType) {
  if (!rating?.rating_id || !rating.create_time) return false
  return Date.now() - Number(rating.create_time) <= EDIT_WINDOW_MS
}

export default function OrderRatingDialog({ ratings, openDialog, handleCloseDialog }: DialogType) {
  const [items, setItems] = useState<RatingType[]>(ratings || [])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const updateRating = useUpdateProductRating()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  useEffect(() => {
    if (openDialog) {
      setItems(ratings || [])
      setEditingId(null)
      setDraft(null)
    }
  }, [openDialog, ratings])

  const editableCount = useMemo(() => items.filter(canEditRating).length, [items])

  const handleClose = async () => {
    await handleCloseDialog()
  }

  const startEdit = (item: RatingType) => {
    setEditingId(item.rating_id)
    setDraft({
      rating_number: Number(item.number) || 5,
      rating_body: item.body || '',
      rating_image: item.image || '',
      clear_image: false,
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setDraft(null)
  }

  const uploadFile = async (files: FileList | null) => {
    if (!draft) return
    if (!files || files.length !== 1) {
      setSnackSeverity('error')
      setSnackMessage('Please upload only one file')
      setSnackOpen(true)
      return
    }
    try {
      const urls = await uploadFiles([files[0]])
      if (!urls[0]) throw new Error('Upload failed')
      setDraft({ ...draft, rating_image: urls[0], clear_image: false })
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Upload failed. Please try again.'))
      setSnackOpen(true)
    }
  }

  const saveEdit = async (ratingId: number) => {
    if (!draft) return
    const body = draft.rating_body.trim()
    if (!body) {
      setSnackSeverity('error')
      setSnackMessage('Review text is required')
      setSnackOpen(true)
      return
    }
    if (draft.rating_number < 1 || draft.rating_number > 5) {
      setSnackSeverity('error')
      setSnackMessage('Rating must be between 1 and 5')
      setSnackOpen(true)
      return
    }
    try {
      await updateRating.mutateAsync({
        rating_id: ratingId,
        rating_number: draft.rating_number,
        rating_body: body,
        rating_image: draft.clear_image ? undefined : draft.rating_image || undefined,
        clear_image: draft.clear_image,
      })
      setItems((prev) =>
        prev.map((r) =>
          r.rating_id === ratingId
            ? {
                ...r,
                number: draft.rating_number,
                body,
                image: draft.clear_image ? '' : draft.rating_image || r.image,
              }
            : r
        )
      )
      cancelEdit()
      setSnackSeverity('success')
      setSnackMessage('Rating updated')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to update rating'))
      setSnackOpen(true)
    }
  }

  const softDelete = async (ratingId: number) => {
    if (!window.confirm('Delete this review? This cannot be undone within the edit window.')) {
      return
    }
    try {
      await updateRating.mutateAsync({ rating_id: ratingId, soft_delete: true })
      setItems((prev) => prev.filter((r) => r.rating_id !== ratingId))
      if (editingId === ratingId) cancelEdit()
      setSnackSeverity('success')
      setSnackMessage('Rating deleted')
      setSnackOpen(true)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to delete rating'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog open={openDialog} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Product Ratings
            <Badge variant="secondary">{items?.length || 0}</Badge>
          </DialogTitle>
          {editableCount > 0 ? (
            <p className="text-xs text-muted-foreground">
              You can edit or delete reviews for 14 days after posting.
            </p>
          ) : null}
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-6 p-2">
          {items && items.length > 0 ? (
            items.map((item, index) => {
              const editable = canEditRating(item)
              const isEditing = editingId === item.rating_id && draft

              return (
                <Card key={item.rating_id || index}>
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {isEditing ? (
                          <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setDraft({ ...draft, rating_number: star })}
                              >
                                <Star
                                  className={cn(
                                    'w-5 h-5',
                                    star <= draft.rating_number
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground'
                                  )}
                                />
                              </button>
                            ))}
                          </div>
                        ) : (
                          <>
                            <div className="flex">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-5 h-5 ${
                                    i < (item.number || 0)
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-muted-foreground'
                                  }`}
                                />
                              ))}
                            </div>
                            <Badge variant="outline">{item.number}/5</Badge>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Calendar className="w-4 h-4" />
                        {item.create_time
                          ? new Date(item.create_time).toLocaleDateString()
                          : '—'}
                      </div>
                    </div>

                    {item.product_option && (
                      <div className="flex flex-wrap gap-1.5">
                        {item.product_option.split(',').map((option, i) => (
                          <Badge key={i} variant="secondary">
                            {option.trim()}
                          </Badge>
                        ))}
                      </div>
                    )}

                    {isEditing ? (
                      <>
                        <Textarea
                          rows={4}
                          value={draft.rating_body}
                          onChange={(e) => setDraft({ ...draft, rating_body: e.target.value })}
                          placeholder="Update your review…"
                        />
                        <div className="border border-dashed border-border rounded-lg p-3">
                          {draft.rating_image && !draft.clear_image ? (
                            <div className="relative inline-block">
                              <RemoteImage
                                src={GetAbosolutePathByRelative(draft.rating_image)}
                                alt="Review"
                                width={160}
                                height={120}
                                className="max-h-28 w-auto rounded-lg"
                              />
                              <Button
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-7 w-7"
                                onClick={() =>
                                  setDraft({ ...draft, rating_image: '', clear_image: true })
                                }
                              >
                                <X className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <label className="cursor-pointer block">
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => uploadFile(e.target.files)}
                              />
                              <div className="flex flex-col items-center py-4 text-muted-foreground hover:text-foreground">
                                <ImageIcon className="w-8 h-8 mb-2" />
                                <p className="text-sm">Add or replace photo</p>
                              </div>
                            </label>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            onClick={() => saveEdit(item.rating_id)}
                            disabled={updateRating.isPending}
                          >
                            {updateRating.isPending ? 'Saving…' : 'Save changes'}
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                            disabled={updateRating.isPending}
                          >
                            Cancel
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-sm leading-relaxed text-foreground">{item.body}</p>
                        {item.image && (
                          <RemoteImage
                            src={GetAbosolutePathByRelative(item.image)}
                            alt="Review photo"
                            width={180}
                            height={180}
                            className="max-w-[180px] h-auto rounded-lg border mt-2"
                          />
                        )}
                        {editable ? (
                          <div className="flex flex-wrap gap-2 pt-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5"
                              onClick={() => startEdit(item)}
                            >
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 text-red-500 hover:text-red-600"
                              onClick={() => softDelete(item.rating_id)}
                              disabled={updateRating.isPending}
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </Button>
                          </div>
                        ) : null}
                      </>
                    )}
                  </CardContent>
                </Card>
              )
            })
          ) : (
            <Card>
              <CardContent className="py-16 text-center">
                <p className="text-muted-foreground">No ratings yet</p>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleClose} variant="outline" className="w-full">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
