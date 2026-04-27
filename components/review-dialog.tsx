'use client'

import { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { StarRating } from '@/components/star-rating'
import { Spinner } from '@/components/ui/spinner'
import { Order } from '@/lib/types'
import { createReview } from '@/services/firestore'
import { toast } from 'sonner'

interface ReviewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order
  customerId: string
  customerName: string
  onReviewSubmitted?: () => void
}

export function ReviewDialog({
  open,
  onOpenChange,
  order,
  customerId,
  customerName,
  onReviewSubmitted,
}: ReviewDialogProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating')
      return
    }

    if (!order.acceptedWorkerId) {
      toast.error('No worker assigned to this order')
      return
    }

    setLoading(true)
    try {
      await createReview({
        orderId: order.id,
        workerId: order.acceptedWorkerId,
        customerId,
        customerName,
        rating,
        comment,
      })

      toast.success('Thank you for your review!')
      onOpenChange(false)
      setRating(0)
      setComment('')
      onReviewSubmitted?.()
    } catch (error) {
      console.error('Error submitting review:', error)
      toast.error('Failed to submit review. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rate Your Experience</DialogTitle>
          <DialogDescription>
            How was your experience with {order.acceptedWorkerName}?
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex flex-col items-center gap-3">
            <Label className="text-base">Your Rating</Label>
            <StarRating
              rating={rating}
              size="lg"
              interactive
              onRatingChange={setRating}
            />
            <p className="text-sm text-muted-foreground">
              {rating === 0 && 'Tap to rate'}
              {rating === 1 && 'Poor'}
              {rating === 2 && 'Fair'}
              {rating === 3 && 'Good'}
              {rating === 4 && 'Very Good'}
              {rating === 5 && 'Excellent'}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Your Review (Optional)</Label>
            <Textarea
              id="comment"
              placeholder="Share your experience with this worker..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[100px]"
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading || rating === 0}>
            {loading ? <Spinner className="h-4 w-4" /> : 'Submit Review'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
