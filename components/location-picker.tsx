'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { MapPin, Crosshair, Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface LocationPickerProps {
  onLocationSelect: (location: { lat: number; lng: number; address: string }) => void
  defaultLocation?: { lat: number; lng: number; address?: string }
}

export function LocationPicker({ onLocationSelect, defaultLocation }: LocationPickerProps) {
  const [loading, setLoading] = useState(false)
  const [address, setAddress] = useState(defaultLocation?.address || '')
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(
    defaultLocation ? { lat: defaultLocation.lat, lng: defaultLocation.lng } : null
  )

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser')
      return
    }

    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        setLocation({ lat: latitude, lng: longitude })
        
        // Try to get address from coordinates (reverse geocoding placeholder)
        const addressStr = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        setAddress(addressStr)
        onLocationSelect({ lat: latitude, lng: longitude, address: addressStr })
        setLoading(false)
        toast.success('Location detected')
      },
      (error) => {
        setLoading(false)
        toast.error('Unable to retrieve your location')
        console.error(error)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleAddressChange = (value: string) => {
    setAddress(value)
    if (location) {
      onLocationSelect({ ...location, address: value })
    }
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Location
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={getCurrentLocation}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Crosshair className="h-4 w-4 mr-2" />
                Detect Location
              </>
            )}
          </Button>
        </div>

        <Input
          placeholder="Enter your address or use GPS"
          value={address}
          onChange={(e) => handleAddressChange(e.target.value)}
        />

        {location && (
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <MapPin className="h-3 w-3" />
            GPS: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
