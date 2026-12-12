import { FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCreateProductUpdate, useProductUpdateList } from '@/hooks/queries/useProductUpdates'
import { Loader2, Newspaper } from 'lucide-react'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'
import { getErrorMessage } from '@/utils/http/toUserMessage'

type Props = {
  productId: number
}

function relativeTime(ms: number): string {
  if (!ms) return ''
  const diff = Date.now() - ms
  const min = Math.round(diff / 60000)
  if (min < 60) return `${Math.max(1, min)}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  return new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const ProductUpdatesEditor = ({ productId }: Props) => {
  const listQuery = useProductUpdateList(20, productId)
  const createUpdate = useCreateProductUpdate()
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [sourceUrl, setSourceUrl] = useState('')

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await createUpdate.mutateAsync({
        product_id: productId,
        title: title.trim(),
        summary: summary.trim(),
        source_url: sourceUrl.trim() || undefined,
      })
      setTitle('')
      setSummary('')
      setSourceUrl('')
      setSnackSeverity('success')
      setSnackMessage('Update published')
      setSnackOpen(true)
    } catch (err) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(err, 'Failed to publish update'))
      setSnackOpen(true)
    }
  }

  const items = listQuery.data ?? []

  return (
    <div className="space-y-6 p-4 sm:p-5">
      <div>
        <h3 className="text-base font-semibold text-foreground">Product updates</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Publish changelog notes for the homepage Hot updates rail. Keep them short and dated.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-3 rounded-xl border border-border p-4">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Update title"
          required
          maxLength={200}
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none ring-sky-500/30 focus:ring-2"
        />
        <textarea
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="One or two sentence summary"
          required
          maxLength={500}
          rows={3}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none ring-sky-500/30 focus:ring-2"
        />
        <input
          value={sourceUrl}
          onChange={(e) => setSourceUrl(e.target.value)}
          placeholder="Source URL (optional)"
          className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none ring-sky-500/30 focus:ring-2"
        />
        <Button type="submit" disabled={createUpdate.isPending} className="rounded-xl">
          {createUpdate.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Publish update'}
        </Button>
      </form>

      <div className="space-y-2">
        <p className="text-sm font-medium text-foreground">Recent</p>
        {listQuery.isLoading ? (
          <div className="flex justify-center py-8 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border py-10 text-center">
            <Newspaper className="h-7 w-7 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No updates yet</p>
          </div>
        ) : (
          <ul className="divide-y divide-border rounded-xl border border-border">
            {items.map((item) => (
              <li key={item.update_id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{item.title}</p>
                  <span className="text-[11px] text-muted-foreground">
                    {relativeTime(item.published_at)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{item.summary}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default ProductUpdatesEditor
