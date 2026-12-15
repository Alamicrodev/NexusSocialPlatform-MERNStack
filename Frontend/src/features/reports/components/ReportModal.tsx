import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useCreateReport } from '../hooks/useCreateReport'
import type { ReportType } from '../types'

interface ReportModalProps {
  type: ReportType
  targetId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

//needs an update, coz we will also be passing the postid in case of a comment report 

export function ReportModal({ type, targetId, open, onOpenChange }: ReportModalProps) {
  const [reason, setReason] = useState('')
  const createReport = useCreateReport()

  const handleSubmit = () => {
    createReport.mutate(
      { type, reason, [type]: targetId },
      {
        onSuccess: () => {
          setReason('')
          onOpenChange(false)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Report {type}</DialogTitle>
        </DialogHeader>

        <Textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="What's wrong with this?"
          className="min-h-20"
          maxLength={500}
        />

        {createReport.isSuccess ? (
          <p className="text-sm text-green-600 dark:text-green-400">Report submitted — thanks for flagging this.</p>
        ) : (
          <div className="flex justify-end gap-2">
            <Button className="hover:cursor-pointer" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button className="hover:cursor-pointer" onClick={handleSubmit} disabled={createReport.isPending || !reason.trim()}>
              {createReport.isPending ? 'Submitting...' : 'Submit report'}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}