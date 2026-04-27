'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ServiceCard } from '@/components/service-card'
import { LocationPicker } from '@/components/location-picker'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Spinner } from '@/components/ui/spinner'
import { SERVICE_CATEGORIES } from '@/lib/types'
import { useAuth } from '@/lib/auth-context'
import { createOrder } from '@/services/firestore'
import { toast } from 'sonner'
import { Upload, DollarSign, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react'

function OrderForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, userData, loading: authLoading } = useAuth()
  
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    serviceType: searchParams.get('service') || '',
    description: '',
    images: [] as string[],
    location: { lat: 0, lng: 0, address: '' },
    payWithCash: false,
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/order')
    }
  }, [user, authLoading, router])

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading..." />
        </div>
        <Footer />
      </div>
    )
  }

  if (!user) return null

  const handleServiceSelect = (serviceId: string) => {
    setFormData({ ...formData, serviceType: serviceId })
  }

  const handleLocationSelect = (location: { lat: number; lng: number; address: string }) => {
    setFormData({ ...formData, location })
  }

  const handleSubmit = async () => {
    if (!formData.serviceType) {
      toast.error('Please select a service')
      return
    }
    if (!formData.description) {
      toast.error('Please describe your job')
      return
    }
    if (!formData.location.lat && !formData.location.address) {
      toast.error('Please set your location')
      return
    }

    setLoading(true)
    try {
      await createOrder({
        customerId: user.uid,
        customerName: userData?.name || 'Customer',
        serviceType: formData.serviceType,
        description: formData.description,
        images: formData.images,
        location: formData.location,
        status: 'pending',
        payWithCash: formData.payWithCash,
      })
      
      toast.success('Order created successfully! Workers will send you offers soon.')
      router.push('/dashboard')
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Failed to create order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const canProceed = () => {
    switch (step) {
      case 1:
        return !!formData.serviceType
      case 2:
        return !!formData.description && (formData.location.lat !== 0 || formData.location.address)
      default:
        return true
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center font-semibold
                    transition-colors duration-300
                    ${step >= s ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}
                  `}>
                    {step > s ? <CheckCircle className="h-5 w-5" /> : s}
                  </div>
                  {s < 3 && (
                    <div className={`w-12 h-1 mx-2 transition-colors duration-300 ${step > s ? 'bg-primary' : 'bg-secondary'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-8 mt-2 text-sm">
              <span className={step >= 1 ? 'text-primary' : 'text-muted-foreground'}>Service</span>
              <span className={step >= 2 ? 'text-primary' : 'text-muted-foreground'}>Details</span>
              <span className={step >= 3 ? 'text-primary' : 'text-muted-foreground'}>Confirm</span>
            </div>
          </div>

          {/* Step 1: Select Service */}
          {step === 1 && (
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle>What service do you need?</CardTitle>
                <CardDescription>Select the type of service you&apos;re looking for</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {SERVICE_CATEGORIES.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      onClick={() => handleServiceSelect(service.id)}
                      selected={formData.serviceType === service.id}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Job Details */}
          {step === 2 && (
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle>Tell us about your job</CardTitle>
                <CardDescription>Provide details so workers can give you accurate quotes</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="description">Job Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what you need done in detail..."
                    className="min-h-[120px]"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  defaultLocation={formData.location.lat ? formData.location : undefined}
                />

                <div className="space-y-2">
                  <Label>Add Photos (Optional)</Label>
                  <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload images</p>
                    <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Review & Submit */}
          {step === 3 && (
            <Card className="animate-fade-in">
              <CardHeader>
                <CardTitle>Review Your Order</CardTitle>
                <CardDescription>Make sure everything looks correct before submitting</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4 p-4 bg-secondary/30 rounded-lg">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Service</span>
                    <span className="font-medium capitalize">{formData.serviceType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Location</span>
                    <span className="font-medium">{formData.location.address || 'GPS Location Set'}</span>
                  </div>
                  <div className="border-t border-border pt-4">
                    <p className="text-sm text-muted-foreground mb-1">Description</p>
                    <p className="text-sm">{formData.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center gap-3">
                    <DollarSign className="h-5 w-5 text-primary" />
                    <div>
                      <p className="font-medium">Pay with Cash</p>
                      <p className="text-sm text-muted-foreground">Pay the worker directly in cash</p>
                    </div>
                  </div>
                  <Switch
                    checked={formData.payWithCash}
                    onCheckedChange={(checked) => setFormData({ ...formData, payWithCash: checked })}
                  />
                </div>

                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <p className="text-sm text-center">
                    After submitting, workers in your area will send you offers. You can review and accept the best offer.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={() => setStep(step - 1)}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            
            {step < 3 ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!canProceed()}
              >
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="min-w-[140px]"
              >
                {loading ? <Spinner className="h-5 w-5" /> : 'Submit Order'}
              </Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default function OrderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    }>
      <OrderForm />
    </Suspense>
  )
}
