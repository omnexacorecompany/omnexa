import { cn } from '@/lib/utils'
import { Spinner } from '@/components/ui/spinner'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  fullScreen?: boolean
  text?: string
}

export function LoadingSpinner({ size = 'md', className, fullScreen, text }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-background z-50">
        <Spinner className={cn(sizeClasses[size], 'text-primary', className)} />
        {text && <p className="mt-4 text-muted-foreground animate-pulse">{text}</p>}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <Spinner className={cn(sizeClasses[size], 'text-primary')} />
      {text && <p className="text-sm text-muted-foreground">{text}</p>}
    </div>
  )
}
