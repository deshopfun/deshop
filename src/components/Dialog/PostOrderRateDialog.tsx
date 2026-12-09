import { useSnackPresistStore } from '@/lib'
import { useEffect, useState } from 'react'
import { PostRatingType } from '@/utils/types'
import { uploadFiles } from '@/utils/upload'
import { useSubmitProductRating } from '@/hooks/queries/useProductRating'

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

import { Star, X, Image as ImageIcon } from 'lucide-react'
import { GetAbosolutePathByRelative } from '@/utils/image'
import RemoteImage from '@/components/Image/RemoteImage'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'

interface DialogType {
  orderId: number
  orderItems: PostRatingType[]
  openDialog: boolean
  handleCloseDialog: () => Promise<void>
}

export default function PostOrderRateDialog({
  orderId,
  orderItems,
  openDialog,
  handleCloseDialog,
}: DialogType) {
  const [ratings, setRatings] = useState<PostRatingType[]>([])
  const [countRating, setCountRating] = useState<number>(0)
  const submitRating = useSubmitProductRating()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((state) => ({
      setSnackSeverity: state.setSnackSeverity,
      setSnackMessage: state.setSnackMessage,
      setSnackOpen: state.setSnackOpen,
    }))
  )

  const uploadFile = async (files: FileList | null, ratingIndex: number) => {
    if (!files || files.length !== 1) {
      setSnackSeverity('error')
      setSnackMessage('Please upload only one file')
      setSnackOpen(true)
      return
    }

    try {
      const urls = await uploadFiles([files[0]])

      if (urls[0]) {
        setRatings((prev) =>
          prev.map((rating, i) =>
            i === ratingIndex ? { ...rating, rating_image: urls[0] } : rating
          )
        )
      } else {
        setSnackSeverity('error')
        setSnackMessage('Upload failed. Please try again.')
        setSnackOpen(true)
      }
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Something went wrong. Please try again.'))
      setSnackOpen(true)
      console.error(e)
    }
  }

  const onClickPost = async () => {
    if (!orderId || ratings.length === 0) return

    const incomplete = ratings.find(
      (item) =>
        !item.rating_number ||
        item.rating_number < 1 ||
        item.rating_number > 5 ||
        !String(item.rating_body || '').trim() ||
        !String(item.option || '').trim()
    )
    if (incomplete) {
      setSnackSeverity('error')
      setSnackMessage('Please rate every item with stars and a short review text')
      setSnackOpen(true)
      return
    }

    try {
      await submitRating.mutateAsync({
        order_id: orderId,
        ratings: ratings.map((item) => ({
          option: String(item.option).trim(),
          rating_number: Number(item.rating_number),
          rating_body: String(item.rating_body || '').trim(),
          rating_image: item.rating_image || undefined,
        })),
      })
      setSnackSeverity('success')
      setSnackMessage('Rating posted successfully')
      setSnackOpen(true)
      await handleCloseDialog()
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Something went wrong. Please try again.'))
      setSnackOpen(true)
      console.error(e)
    }
  }

  useEffect(() => {
    setRatings(orderItems)
  }, [orderItems])

  useEffect(() => {
    const count = ratings.filter(
      (item) =>
        item.rating_number &&
        item.rating_number >= 1 &&
        item.rating_number <= 5 &&
        String(item.rating_body || '').trim()
    ).length
    setCountRating(count)
  }, [ratings])

  return (
    <Dialog open={openDialog} onOpenChange={handleCloseDialog}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between pr-8">
            Rate Your Purchase
            <Badge variant="secondary">
              {countRating}/{ratings.length} rated
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto space-y-8 p-2">
          {ratings.map((item, index) => (
            <Card key={index}>
              <CardContent className="p-6 space-y-5">
                <div className="flex gap-4">
                  <RemoteImage
                    src={GetAbosolutePathByRelative(item.image)}
                    alt={item.title}
                    width={64}
                    height={64}
                    className="w-16 h-16 object-cover rounded-lg border"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.option}</p>
                  </div>
                </div>

                <Separator />

                <div>
                  <p className="text-sm font-medium mb-2">How would you rate this product?</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() =>
                          setRatings((prev) =>
                            prev.map((r, i) => (i === index ? { ...r, rating_number: star } : r))
                          )
                        }
                      >
                        <Star
                          className={`w-8 h-8 transition-colors ${
                            star <= (item.rating_number || 0)
                              ? 'fill-yellow-400 text-yellow-400'
                              : 'text-muted-foreground hover:text-yellow-400'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Add Photo (Optional)</p>
                  <div className="border border-dashed border-border rounded-lg p-4">
                    {item.rating_image ? (
                      <div className="relative inline-block">
                        <RemoteImage
                          src={GetAbosolutePathByRelative(item.rating_image)}
                          alt="Review"
                          width={320}
                          height={160}
                          className="max-h-40 w-auto h-auto rounded-lg"
                        />
                        <Button
                          variant="destructive"
                          size="icon"
                          className="absolute -top-2 -right-2"
                          onClick={() =>
                            setRatings((prev) =>
                              prev.map((r, i) => (i === index ? { ...r, rating_image: '' } : r))
                            )
                          }
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => uploadFile(e.target.files, index)}
                        />
                        <div className="flex flex-col items-center py-8 text-muted-foreground hover:text-foreground transition-colors">
                          <ImageIcon className="w-10 h-10 mb-3" />
                          <p>Click to upload photo</p>
                          <p className="text-xs">PNG, JPG up to 5MB</p>
                        </div>
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">
                    Write a Review <span className="text-destructive">*</span>
                  </p>
                  <Textarea
                    rows={4}
                    placeholder="What did you like or dislike? Help others make better decisions..."
                    value={item.rating_body || ''}
                    onChange={(e) =>
                      setRatings((prev) =>
                        prev.map((r, i) =>
                          i === index ? { ...r, rating_body: e.target.value } : r
                        )
                      )
                    }
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <DialogFooter className="gap-3">
          <Button variant="outline" onClick={handleCloseDialog}>
            Cancel
          </Button>
          <Button
            onClick={onClickPost}
            disabled={countRating === 0 || countRating < ratings.length || submitRating.isPending}
          >
            {submitRating.isPending ? 'Posting…' : 'Post Ratings'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
