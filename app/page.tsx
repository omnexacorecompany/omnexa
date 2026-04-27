'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { ServiceCard } from '@/components/service-card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { SERVICE_CATEGORIES } from '@/lib/types'
import { useAuth } from '@/lib/auth-context'
import {
  ArrowRight,
  Users,
  Shield,
  Zap,
  Star,
  MapPin,
  CheckCircle,
  Clock,
  Wallet,
  Briefcase,
} from 'lucide-react'

export default function HomePage() {
  const router = useRouter()
  const { user } = useAuth()
  const [selectedService, setSelectedService] = useState<string | null>(null)

  const handleServiceClick = (serviceId: string) => {
    setSelectedService(serviceId)
    if (user) {
      router.push(`/order?service=${serviceId}`)
    } else {
      router.push(`/register`)
    }
  }

  const stats = [
    { label: 'Active Workers', value: '2,500+', icon: Users },
    { label: 'Completed Jobs', value: '50,000+', icon: CheckCircle },
    { label: 'Cities Covered', value: '48', icon: MapPin },
    { label: 'Customer Rating', value: '4.8/5', icon: Star },
  ]

  const features = [
    {
      icon: Shield,
      title: 'Verified Professionals',
      description: 'All workers are verified and background-checked for your safety.',
    },
    {
      icon: Zap,
      title: 'Fast Response',
      description: 'Get multiple offers within minutes from nearby workers.',
    },
    {
      icon: Wallet,
      title: 'Flexible Payments',
      description: 'Pay with cash or digital wallets - CCP, BaridiMob, Edahabia.',
    },
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Find help anytime, day or night, for urgent repairs.',
    },
  ]

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-background via-background to-secondary/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          <div className="container mx-auto px-4 py-20 md:py-32 relative">
            <div className="max-w-3xl mx-auto text-center space-y-8 animate-fade-in">
              <Badge variant="outline" className="px-4 py-1.5 text-sm border-primary/30 bg-primary/10">
                Now Serving Algeria & Africa
              </Badge>
              
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-balance">
                Find Skilled Workers for{' '}
                <span className="text-primary">Any Service</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
                Connect with verified professionals for painting, plumbing, electrical work, cleaning, and more. 
                Get instant quotes and book with confidence.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="h-14 px-8 text-lg" asChild>
                  <Link href={user ? '/order' : '/register'}>
                    Get Started
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg" asChild>
                  <Link href="/workers">
                    Browse Workers
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-y border-border bg-card/50">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <div 
                  key={stat.label} 
                  className={`text-center animate-fade-in stagger-${index + 1}`}
                >
                  <stat.icon className="h-8 w-8 mx-auto text-primary mb-2" />
                  <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Our Services</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Choose from a wide range of professional services. Click to get started with your project.
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {SERVICE_CATEGORIES.map((service, index) => (
              <div key={service.id} className={`animate-fade-in stagger-${(index % 5) + 1}`}>
                <ServiceCard
                  service={service}
                  onClick={() => handleServiceClick(service.id)}
                  selected={selectedService === service.id}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section className="bg-secondary/30 border-y border-border">
          <div className="container mx-auto px-4 py-20">
            <div className="text-center space-y-4 mb-12">
              <h2 className="text-3xl md:text-4xl font-bold">Why Choose OMNEXA?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We make finding and hiring service professionals simple, safe, and affordable.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <Card key={feature.title} className={`animate-fade-in stagger-${index + 1} bg-card/50 hover:bg-card transition-colors`}>
                  <CardContent className="p-6 text-center">
                    <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="container mx-auto px-4 py-20">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">How It Works</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Getting help is as easy as 1-2-3
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { step: '1', title: 'Post Your Job', description: 'Describe what you need and add your location' },
              { step: '2', title: 'Get Offers', description: 'Receive competitive offers from nearby workers' },
              { step: '3', title: 'Hire & Pay', description: 'Choose the best offer and pay securely' },
            ].map((item, index) => (
              <div key={item.step} className={`text-center animate-fade-in stagger-${index + 1}`}>
                <div className="w-16 h-16 rounded-full bg-primary text-primary-foreground text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-br from-primary/20 via-primary/10 to-accent/10 border-y border-primary/20">
          <div className="container mx-auto px-4 py-20">
            <div className="max-w-3xl mx-auto text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">Ready to Get Started?</h2>
              <p className="text-lg text-muted-foreground">
                Join thousands of satisfied customers and verified professionals on OMNEXA.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="h-14 px-8" asChild>
                  <Link href="/register">
                    <Users className="mr-2 h-5 w-5" />
                    I Need a Service
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8" asChild>
                  <Link href="/register?role=worker">
                    <Briefcase className="mr-2 h-5 w-5" />
                    I Want to Work
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
