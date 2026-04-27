'use client'

import { Offer } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Star, Clock, CheckCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface OfferCardProps {
  offer: Offer
  onAccept?: () => void
  showActions?: boolean
}

export function OfferCard({ offer, onAccept, showActions }: OfferCardProps) {
  const createdAt = offer.createdAt instanceof Date 
    ? offer.createdAt 
    : new Date((offer.createdAt as { seconds: number }).seconds * 1000)

  return (
    <Card className={`transition-all duration-300 ${offer.status === 'accepted' ? 'border-primary' : 'hover:border-primary/50'}`}>
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-12 w-12">
            <AvatarImage src={offer.workerImage} alt={offer.workerName} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {offer.workerName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold">{offer.workerName}</h4>
              <div className="flex items-center gap-1 text-accent">
                <Star className="h-3 w-3 fill-current" />
                <span className="text-sm">{offer.workerRating.toFixed(1)}</span>
              </div>
              {offer.status === 'accepted' && (
                <Badge className="bg-primary text-primary-foreground">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Accepted
                </Badge>
              )}
            </div>
            
            <div className="mt-2 flex items-center gap-4 text-sm">
              <div className="font-bold text-lg text-primary">
                {offer.price.toFixed(2)} DZD
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="h-4 w-4" />
                {offer.estimatedTime}
              </div>
            </div>
            
            {offer.message && (
              <p className="mt-2 text-sm text-muted-foreground">{offer.message}</p>
            )}
            
            <div className="mt-2 text-xs text-muted-foreground">
              {formatDistanceToNow(createdAt, { addSuffix: true })}
            </div>
          </div>
          
          {showActions && offer.status === 'pending' && (
            <Button size="sm" onClick={onAccept}>
              Accept
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
