'use client'

import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  onRatingChange?: (rating: number) => void
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  interactive = false,
  onRatingChange,
}: StarRatingProps) {
  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-5 w-5',
    lg: 'h-7 w-7',
  }

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxRating }, (_, i) => {
        const filled = i < rating
        return (
          <Star
            key={i}
            className={cn(
              sizeClasses[size],
              'transition-colors',
              filled ? 'fill-accent text-accent' : 'text-muted-foreground',
              interactive && 'cursor-pointer hover:text-accent hover:scale-110'
            )}
            onClick={() => interactive && onRatingChange?.(i + 1)}
          />
        )
      })}
    </div>
  )
}
