import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { REPORTS, REPORT_TYPE } from '@/packages/constants'
import { useSubmitReport } from '@/hooks/queries/useReport'
import { getErrorMessage } from '@/utils/http/toUserMessage'
import { useSnackPresistStore } from '@/lib'
import { useShallow } from 'zustand/react/shallow'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  peerUuid: string
  peerUsername: string
}

export default function ReportUserDialog({ open, onOpenChange, peerUuid, peerUsername }: Props) {
  const [selectReport, setSelectReport] = useState('')
  const [details, setDetails] = useState('')
  const submitReport = useSubmitReport()

  const { setSnackSeverity, setSnackMessage, setSnackOpen } = useSnackPresistStore(
    useShallow((s) => ({
      setSnackSeverity: s.setSnackSeverity,
      setSnackMessage: s.setSnackMessage,
      setSnackOpen: s.setSnackOpen,
    }))
  )

  const reset = () => {
    setSelectReport('')
    setDetails('')
  }

  const onSubmit = async () => {
    if (!selectReport) {
      setSnackSeverity('error')
      setSnackMessage('Please select a reason')
      setSnackOpen(true)
      return
    }
    try {
      await submitReport.mutateAsync({
        report_type: REPORT_TYPE.CHAT,
        uuid: peerUuid,
        select: selectReport,
        detail: details,
      })
      setSnackSeverity('success')
      setSnackMessage('Report submitted')
      setSnackOpen(true)
      reset()
      onOpenChange(false)
    } catch (e) {
      setSnackSeverity('error')
      setSnackMessage(getErrorMessage(e, 'Failed to submit report'))
      setSnackOpen(true)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset()
        onOpenChange(v)
      }}
    >
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>Report @{peerUsername}</DialogTitle>
        </DialogHeader>

        <RadioGroup value={selectReport} onValueChange={setSelectReport} className="space-y-3">
          {REPORTS.map((report) => (
            <div key={report.id} className="flex items-start gap-3 rounded-xl border border-border p-3">
              <RadioGroupItem value={String(report.id)} id={`chat-report-${report.id}`} className="mt-1" />
              <div className="min-w-0">
                <Label htmlFor={`chat-report-${report.id}`} className="cursor-pointer font-medium">
                  {report.title}
                </Label>
                <p className="mt-1 text-xs text-muted-foreground">{report.content}</p>
              </div>
            </div>
          ))}
        </RadioGroup>

        <div className="space-y-2">
          <Label htmlFor="chat-report-detail">Additional details</Label>
          <Textarea
            id="chat-report-detail"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Optional context for moderators"
            className="min-h-24 rounded-xl"
          />
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            className="rounded-xl bg-sky-500 text-white hover:bg-sky-600"
            disabled={submitReport.isPending}
            onClick={() => void onSubmit()}
          >
            Submit report
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
