'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { LoadingSpinner } from '@/components/loading-spinner'
import { StarRating } from '@/components/star-rating'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Worker, Review } from '@/lib/types'
import { getWorker, getReviewsByWorker } from '@/services/firestore'
import { useAuth } from '@/lib/auth-context'
import { 
  MapPin, 
  Phone, 
  Mail, 
  Star, 
  CheckCircle, 
  Clock, 
  Calendar,
  ArrowLeft,
  MessageSquare,
  Briefcase,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

// Demo worker for fallback
const demoWorker: Worker = {
  id: '1',
  userId: '1',
  name: 'Ahmed Benali',
  email: 'ahmed@example.com',
  phone: '+213 555 1234',
  profileImage: '',
  skills: ['Plumbing', 'HVAC', 'Electricity'],
  serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Algiers, Algeria', radius: 20 },
  portfolio: [],
  rating: 4.8,
  reviewCount: 45,
  availability: true,
  isPro: true,
  experience: '8 years',
  bio: 'Professional plumber with 8 years of experience in residential and commercial plumbing. Specialized in pipe repairs, installations, and emergency services. Licensed and insured for your peace of mind.',
  applicationStatus: 'approved',
  createdAt: new Date(),
  updatedAt: new Date(),
}

const demoReviews: Review[] = [
  {
    id: '1',
    orderId: '1',
    workerId: '1',
    customerId: '2',
    customerName: 'Sarah M.',
    rating: 5,
    comment: 'Excellent work! Ahmed fixed my plumbing issue quickly and professionally. Highly recommended!',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
  },
  {
    id: '2',
    orderId: '2',
    workerId: '1',
    customerId: '3',
    customerName: 'Karim B.',
    rating: 4,
    comment: 'Good service, arrived on time and completed the job well. Fair pricing too.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
  },
  {
    id: '3',
    orderId: '3',
    workerId: '1',
    customerId: '4',
    customerName: 'Fatima Z.',
    rating: 5,
    comment: 'Very professional and knowledgeable. Will definitely hire again for future projects.',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
  },
]

interface WorkerDetailPageProps {
  params: Promise<{ id: string }>
}

export default function WorkerDetailPage({ params }: WorkerDetailPageProps) {
  const { id } = use(params)
  const router = useRouter()
  const { user } = useAuth()
  const [worker, setWorker] = useState<Worker | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadWorker = async () => {
      try {
        const fetchedWorker = await getWorker(id)
        const fetchedReviews = await getReviewsByWorker(id)
        
        if (fetchedWorker) {
          setWorker(fetchedWorker)
          setReviews(fetchedReviews)
        } else {
          // Use demo data for display
          setWorker(demoWorker)
          setReviews(demoReviews)
        }
      } catch (error) {
        console.error('Error loading worker:', error)
        setWorker(demoWorker)
        setReviews(demoReviews)
      } finally {
        setLoading(false)
      }
    }

    loadWorker()
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading worker profile..." />
        </div>
        <Footer />
      </div>
    )
  }

  if (!worker) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">Worker not found</h2>
            <p className="text-muted-foreground mb-4">The worker you are looking for does not exist.</p>
            <Button asChild>
              <Link href="/workers">Browse Workers</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          className="mb-6"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Header */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="relative">
                    <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
                      <AvatarImage src={worker.profileImage} alt={worker.name} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-4xl">
                        {worker.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    {worker.isPro && (
                      <Badge className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        PRO
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex-1 space-y-4">
                    <div>
                      <h1 className="text-2xl font-bold">{worker.name}</h1>
                      <div className="flex items-center gap-4 mt-2 flex-wrap">
                        <div className="flex items-center gap-1 text-accent">
                          <Star className="h-5 w-5 fill-current" />
                          <span className="font-semibold">{worker.rating.toFixed(1)}</span>
                          <span className="text-muted-foreground">({worker.reviewCount} reviews)</span>
                        </div>
                        <span className={`flex items-center gap-1.5 ${worker.availability ? 'text-primary' : 'text-muted-foreground'}`}>
                          <span className={`h-2 w-2 rounded-full ${worker.availability ? 'bg-primary animate-pulse' : 'bg-muted-foreground'}`} />
                          {worker.availability ? 'Available Now' : 'Currently Busy'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {worker.skills.map(skill => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                    
                    {worker.bio && (
                      <p className="text-muted-foreground">{worker.bio}</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs defaultValue="reviews" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              </TabsList>
              
              <TabsContent value="reviews" className="space-y-4 mt-4">
                {reviews.length > 0 ? (
                  reviews.map(review => {
                    const createdAt = review.createdAt instanceof Date 
                      ? review.createdAt 
                      : new Date((review.createdAt as { seconds: number }).seconds * 1000)
                    
                    return (
                      <Card key={review.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-10 w-10">
                              <AvatarFallback className="bg-secondary">
                                {review.customerName.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium">{review.customerName}</span>
                                <span className="text-xs text-muted-foreground">
                                  {formatDistanceToNow(createdAt, { addSuffix: true })}
                                </span>
                              </div>
                              <StarRating rating={review.rating} size="sm" />
                              <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <MessageSquare className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">No reviews yet</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
              
              <TabsContent value="portfolio" className="mt-4">
                <Card>
                  <CardContent className="p-8 text-center">
                    <Briefcase className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No portfolio items yet</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span className="text-sm">{worker.serviceArea.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-primary" />
                  <span className="text-sm">{worker.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-primary" />
                  <span className="text-sm">{worker.email}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-primary" />
                  <span className="text-sm">Experience: {worker.experience}</span>
                </div>
              </CardContent>
            </Card>

            {/* Hire Button */}
            <Button 
              className="w-full h-12 text-lg"
              disabled={!worker.availability}
              asChild
            >
              <Link href={user ? `/order?worker=${worker.id}` : '/login'}>
                {worker.availability ? 'Hire Now' : 'Currently Unavailable'}
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
