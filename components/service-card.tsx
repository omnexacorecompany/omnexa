'use client'

import { ServiceCategory } from '@/lib/types'
import { Card, CardContent } from '@/components/ui/card'
import { Paintbrush, Wrench, Zap, Sparkles, Hammer, Thermometer, Truck, Flower2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  paintbrush: Paintbrush,
  wrench: Wrench,
  zap: Zap,
  sparkles: Sparkles,
  hammer: Hammer,
  thermometer: Thermometer,
  truck: Truck,
  flower: Flower2,
}

interface ServiceCardProps {
  service: ServiceCategory
  onClick?: () => void
  selected?: boolean
}

export function ServiceCard({ service, onClick, selected }: ServiceCardProps) {
  const Icon = iconMap[service.icon] || Wrench

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-300 hover:scale-105 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10',
        selected && 'border-primary bg-primary/10 shadow-lg shadow-primary/20'
      )}
      onClick={onClick}
    >
      <CardContent className="flex flex-col items-center justify-center p-6 text-center">
        <div className={cn(
          'mb-4 rounded-full p-4 transition-colors',
          selected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'
        )}>
          <Icon className="h-8 w-8" />
        </div>
        <h3 className="font-semibold text-foreground">{service.name}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{service.description}</p>
      </CardContent>
    </Card>
  )
}
