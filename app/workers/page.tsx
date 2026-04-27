'use client'

import { useState, useEffect } from 'react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { WorkerCard } from '@/components/worker-card'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SERVICE_CATEGORIES, Worker } from '@/lib/types'
import { getApprovedWorkers, getWorkersBySkill } from '@/services/firestore'
import { Search, Filter, MapPin, X } from 'lucide-react'

// Demo workers for initial display
const demoWorkers: Worker[] = [
  {
    id: '1',
    userId: '1',
    name: 'Ahmed Benali',
    email: 'ahmed@example.com',
    phone: '+213 555 1234',
    profileImage: '',
    skills: ['Plumbing', 'HVAC'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Algiers, Algeria', radius: 20 },
    portfolio: [],
    rating: 4.8,
    reviewCount: 45,
    availability: true,
    isPro: true,
    experience: '8 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    userId: '2',
    name: 'Karim Mansouri',
    email: 'karim@example.com',
    phone: '+213 555 5678',
    profileImage: '',
    skills: ['Electricity', 'Painting'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Oran, Algeria', radius: 15 },
    portfolio: [],
    rating: 4.6,
    reviewCount: 32,
    availability: true,
    isPro: false,
    experience: '5 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    userId: '3',
    name: 'Fatima Zohra',
    email: 'fatima@example.com',
    phone: '+213 555 9012',
    profileImage: '',
    skills: ['Cleaning', 'Gardening'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Constantine, Algeria', radius: 10 },
    portfolio: [],
    rating: 4.9,
    reviewCount: 67,
    availability: true,
    isPro: true,
    experience: '6 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '4',
    userId: '4',
    name: 'Youcef Hadjadj',
    email: 'youcef@example.com',
    phone: '+213 555 3456',
    profileImage: '',
    skills: ['Carpentry', 'Moving'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Blida, Algeria', radius: 25 },
    portfolio: [],
    rating: 4.5,
    reviewCount: 28,
    availability: false,
    isPro: false,
    experience: '4 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '5',
    userId: '5',
    name: 'Nadia Bouzid',
    email: 'nadia@example.com',
    phone: '+213 555 7890',
    profileImage: '',
    skills: ['Painting', 'Cleaning'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Annaba, Algeria', radius: 15 },
    portfolio: [],
    rating: 4.7,
    reviewCount: 52,
    availability: true,
    isPro: true,
    experience: '7 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '6',
    userId: '6',
    name: 'Mohamed Cherif',
    email: 'mohamed@example.com',
    phone: '+213 555 2345',
    profileImage: '',
    skills: ['Electricity', 'HVAC'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Setif, Algeria', radius: 20 },
    portfolio: [],
    rating: 4.4,
    reviewCount: 19,
    availability: true,
    isPro: false,
    experience: '3 years',
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

export default function WorkersPage() {
  const [workers, setWorkers] = useState<Worker[]>(demoWorkers)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSkill, setSelectedSkill] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const loadWorkers = async () => {
      setLoading(true)
      try {
        let fetchedWorkers: Worker[]
        if (selectedSkill) {
          fetchedWorkers = await getWorkersBySkill(selectedSkill)
        } else {
          fetchedWorkers = await getApprovedWorkers()
        }
        // Combine with demo workers for display
        if (fetchedWorkers.length > 0) {
          setWorkers(fetchedWorkers)
        }
      } catch (error) {
        console.error('Error loading workers:', error)
      } finally {
        setLoading(false)
      }
    }

    loadWorkers()
  }, [selectedSkill])

  const filteredWorkers = workers.filter(worker => {
    const matchesSearch = worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worker.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase())) ||
      worker.serviceArea.address.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesSkill = !selectedSkill || worker.skills.includes(selectedSkill)
    
    return matchesSearch && matchesSkill
  })

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Find Workers</h1>
            <p className="text-muted-foreground">
              Browse verified professionals ready to help with your projects
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, skill, or location..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex gap-2">
              <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="All Services" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Services</SelectItem>
                  {SERVICE_CATEGORIES.map(cat => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowFilters(!showFilters)}
                className={showFilters ? 'bg-primary/10' : ''}
              >
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Active Filters */}
          {(selectedSkill || searchTerm) && (
            <div className="flex flex-wrap gap-2">
              {selectedSkill && selectedSkill !== 'all' && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  {selectedSkill}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setSelectedSkill('')}
                  />
                </Badge>
              )}
              {searchTerm && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  Search: {searchTerm}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => setSearchTerm('')}
                  />
                </Badge>
              )}
            </div>
          )}

          {/* Results Count */}
          <div className="text-sm text-muted-foreground">
            Found {filteredWorkers.length} workers
          </div>

          {/* Workers Grid */}
          {loading ? (
            <div className="py-20">
              <LoadingSpinner size="lg" text="Loading workers..." />
            </div>
          ) : filteredWorkers.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkers.map((worker, index) => (
                <div key={worker.id} className={`animate-fade-in stagger-${(index % 5) + 1}`}>
                  <WorkerCard worker={worker} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-20 text-center">
              <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No workers found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
