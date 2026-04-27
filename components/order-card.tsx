'use client'

import { Order } from '@/lib/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MapPin, Clock, User, DollarSign } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

interface OrderCardProps {
  order: Order
  showActions?: boolean
  onViewOffers?: () => void
  onMarkComplete?: () => void
  isWorkerView?: boolean
}

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  accepted: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  in_progress: 'bg-primary/20 text-primary border-primary/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  cancelled: 'bg-destructive/20 text-destructive border-destructive/30',
}

export function OrderCard({ order, showActions, onViewOffers, onMarkComplete, isWorkerView }: OrderCardProps) {
  const createdAt = order.createdAt instanceof Date 
    ? order.createdAt 
    : new Date((order.createdAt as { seconds: number }).seconds * 1000)

  return (
    <Card className="transition-all duration-300 hover:border-primary/30">
      <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg capitalize">{order.serviceType}</CardTitle>
          <Badge variant="outline" className={statusColors[order.status]}>
            {order.status.replace('_', ' ')}
          </Badge>
        </div>
        {order.payWithCash && (
          <Badge variant="secondary" className="flex items-center gap-1">
            <DollarSign className="h-3 w-3" />
            Cash
          </Badge>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">{order.description}</p>
        
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="truncate">{order.location.address || 'Location set'}</span>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="h-4 w-4 text-primary" />
            <span>{formatDistanceToNow(createdAt, { addSuffix: true })}</span>
          </div>
          {order.acceptedWorkerName && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4 text-primary" />
              <span>Worker: {order.acceptedWorkerName}</span>
            </div>
          )}
          {order.finalPrice && (
            <div className="flex items-center gap-2 text-primary font-medium">
              <DollarSign className="h-4 w-4" />
              <span>{order.finalPrice.toFixed(2)} DZD</span>
            </div>
          )}
        </div>

        {showActions && (
          <div className="flex gap-2 pt-2">
            {order.status === 'pending' && !isWorkerView && (
              <Button size="sm" onClick={onViewOffers} className="flex-1">
                View Offers
              </Button>
            )}
            {order.status === 'in_progress' && (
              <Button size="sm" onClick={onMarkComplete} className="flex-1">
                Mark Complete
              </Button>
            )}
            {order.status === 'accepted' && isWorkerView && (
              <Button size="sm" onClick={onMarkComplete} className="flex-1">
                Start Work
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
