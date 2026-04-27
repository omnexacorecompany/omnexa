'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { LoadingSpinner } from '@/components/loading-spinner'
import { LocationPicker } from '@/components/location-picker'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Spinner } from '@/components/ui/spinner'
import { SERVICE_CATEGORIES } from '@/lib/types'
import { useAuth } from '@/lib/auth-context'
import { createWorkerApplication } from '@/services/firestore'
import { toast } from 'sonner'
import { Briefcase, Upload, CheckCircle } from 'lucide-react'

export default function ApplyPage() {
  const router = useRouter()
  const { user, userData, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    skills: [] as string[],
    experience: '',
    bio: '',
    serviceArea: { lat: 0, lng: 0, address: '', radius: 20 },
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/register?role=worker')
    }
    if (userData) {
      setFormData(prev => ({
        ...prev,
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
      }))
    }
  }, [user, userData, authLoading, router])

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return
    
    if (formData.skills.length === 0) {
      toast.error('Please select at least one skill')
      return
    }
    
    if (!formData.experience) {
      toast.error('Please enter your experience')
      return
    }

    setLoading(true)
    try {
      await createWorkerApplication({
        userId: user.uid,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        skills: formData.skills,
        experience: formData.experience,
        bio: formData.bio,
        serviceArea: formData.serviceArea,
        portfolio: [],
        rating: 0,
        reviewCount: 0,
        availability: true,
        isPro: false,
        applicationStatus: 'pending',
      })
      
      setSubmitted(true)
      toast.success('Application submitted successfully!')
    } catch (error) {
      console.error('Error submitting application:', error)
      toast.error('Failed to submit application. Please try again.')
    } finally {
      setLoading(false)
    }
  }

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

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="max-w-md w-full text-center">
            <CardContent className="p-8">
              <div className="mx-auto w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
              <p className="text-muted-foreground mb-6">
                Thank you for applying to become a worker on OMNEXA. We&apos;ll review your application and get back to you soon.
              </p>
              <Button onClick={() => router.push('/dashboard')}>
                Go to Dashboard
              </Button>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <div className="mx-auto w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
              <Briefcase className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold">Become a Worker</h1>
            <p className="text-muted-foreground mt-2">
              Join OMNEXA and start earning by offering your services
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Tell us about yourself</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Skills */}
            <Card>
              <CardHeader>
                <CardTitle>Your Skills</CardTitle>
                <CardDescription>Select all the services you can offer</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {SERVICE_CATEGORIES.map((category) => (
                    <div
                      key={category.id}
                      className={`
                        flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all
                        ${formData.skills.includes(category.name)
                          ? 'border-primary bg-primary/10'
                          : 'border-border hover:border-primary/50'
                        }
                      `}
                      onClick={() => handleSkillToggle(category.name)}
                    >
                      <Checkbox
                        checked={formData.skills.includes(category.name)}
                        onCheckedChange={() => handleSkillToggle(category.name)}
                      />
                      <span className="text-sm font-medium">{category.name}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Experience */}
            <Card>
              <CardHeader>
                <CardTitle>Experience</CardTitle>
                <CardDescription>Tell us about your professional background</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input
                    id="experience"
                    placeholder="e.g., 5 years"
                    value={formData.experience}
                    onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">About You</Label>
                  <Textarea
                    id="bio"
                    placeholder="Describe your experience, qualifications, and what makes you a great worker..."
                    className="min-h-[120px]"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Service Area */}
            <Card>
              <CardHeader>
                <CardTitle>Service Area</CardTitle>
                <CardDescription>Where can you provide your services?</CardDescription>
              </CardHeader>
              <CardContent>
                <LocationPicker
                  onLocationSelect={(loc) => setFormData({ 
                    ...formData, 
                    serviceArea: { ...loc, radius: 20 } 
                  })}
                />
              </CardContent>
            </Card>

            {/* Portfolio */}
            <Card>
              <CardHeader>
                <CardTitle>Portfolio (Optional)</CardTitle>
                <CardDescription>Upload photos of your previous work</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Click to upload images</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 5MB each</p>
                </div>
              </CardContent>
            </Card>

            <Button type="submit" className="w-full h-12 text-lg" disabled={loading}>
              {loading ? <Spinner className="h-5 w-5" /> : 'Submit Application'}
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  )
}
