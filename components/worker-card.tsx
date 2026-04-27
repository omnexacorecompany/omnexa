'use client'

import Link from 'next/link'
import { Worker } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Star, MapPin, CheckCircle } from 'lucide-react'

interface WorkerCardProps {
  worker: Worker
}

export function WorkerCard({ worker }: WorkerCardProps) {
  return (
    <Link href={`/workers/${worker.id}`}>
      <Card className="cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 overflow-hidden">
        <CardContent className="p-0">
          <div className="relative">
            {worker.isPro && (
              <div className="absolute top-3 right-3 z-10">
                <Badge className="bg-accent text-accent-foreground font-semibold flex items-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  PRO
                </Badge>
              </div>
            )}
            <div className="h-24 bg-gradient-to-br from-primary/20 to-accent/20" />
          </div>
          
          <div className="relative px-4 pb-4">
            <div className="-mt-12 flex items-end gap-4">
              <Avatar className="h-20 w-20 border-4 border-background">
                <AvatarImage src={worker.profileImage} alt={worker.name} />
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                  {worker.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 pb-1">
                <h3 className="font-semibold text-lg truncate">{worker.name}</h3>
                <div className="flex items-center gap-1 text-accent">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-medium">{worker.rating.toFixed(1)}</span>
                  <span className="text-muted-foreground text-sm">({worker.reviewCount})</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="truncate">{worker.serviceArea.address}</span>
              </div>
              
              <div className="flex flex-wrap gap-1.5">
                {worker.skills.slice(0, 3).map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {worker.skills.length > 3 && (
                  <Badge variant="outline" className="text-xs">
                    +{worker.skills.length - 3}
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center justify-between pt-2">
                <span className={`flex items-center gap-1.5 text-sm ${worker.availability ? 'text-primary' : 'text-muted-foreground'}`}>
                  <span className={`h-2 w-2 rounded-full ${worker.availability ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
                  {worker.availability ? 'Available' : 'Busy'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
