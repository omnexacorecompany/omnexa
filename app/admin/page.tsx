'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { LoadingSpinner } from '@/components/loading-spinner'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog'
import { useAuth } from '@/lib/auth-context'
import { User, Worker, Order } from '@/lib/types'
import { 
  getAllUsers, 
  getPendingWorkerApplications, 
  getApprovedWorkers,
  getAllOrders, 
  updateWorkerStatus 
} from '@/services/firestore'
import { toast } from 'sonner'
import { 
  Users, 
  ClipboardList, 
  Shield, 
  CheckCircle, 
  XCircle,
  Clock,
  Star,
  Briefcase,
  TrendingUp,
  DollarSign,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

// Demo data for initial display
const demoUsers: User[] = [
  { id: '1', email: 'customer@test.com', name: 'Ahmed Customer', role: 'customer', walletBalance: 5000, createdAt: new Date(), updatedAt: new Date() },
  { id: '2', email: 'worker@test.com', name: 'Karim Worker', role: 'worker', walletBalance: 12500, createdAt: new Date(), updatedAt: new Date() },
  { id: '3', email: 'admin@test.com', name: 'Admin User', role: 'admin', walletBalance: 0, createdAt: new Date(), updatedAt: new Date() },
]

const demoPendingWorkers: Worker[] = [
  {
    id: '1',
    userId: '4',
    name: 'New Applicant',
    email: 'applicant@test.com',
    phone: '+213 555 1234',
    skills: ['Plumbing', 'Electricity'],
    serviceArea: { lat: 36.75, lng: 3.06, address: 'Algiers', radius: 20 },
    portfolio: [],
    rating: 0,
    reviewCount: 0,
    availability: true,
    isPro: false,
    experience: '3 years',
    bio: 'Experienced plumber looking to join OMNEXA',
    applicationStatus: 'pending',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24),
    updatedAt: new Date(),
  },
]

const demoOrders: Order[] = [
  {
    id: '1',
    customerId: '1',
    customerName: 'Ahmed',
    serviceType: 'plumbing',
    description: 'Fix leaking pipe',
    location: { lat: 36.75, lng: 3.06, address: 'Algiers' },
    status: 'completed',
    payWithCash: true,
    finalPrice: 3500,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
    updatedAt: new Date(),
  },
  {
    id: '2',
    customerId: '1',
    customerName: 'Sara',
    serviceType: 'painting',
    description: 'Paint living room',
    location: { lat: 36.75, lng: 3.06, address: 'Oran' },
    status: 'in_progress',
    payWithCash: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
    updatedAt: new Date(),
  },
]

export default function AdminPage() {
  const router = useRouter()
  const { user, userData, loading: authLoading } = useAuth()
  const [users, setUsers] = useState<User[]>(demoUsers)
  const [pendingWorkers, setPendingWorkers] = useState<Worker[]>(demoPendingWorkers)
  const [approvedWorkers, setApprovedWorkers] = useState<Worker[]>([])
  const [orders, setOrders] = useState<Order[]>(demoOrders)
  const [loading, setLoading] = useState(true)
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null)
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)

  useEffect(() => {
    if (!authLoading && (!user || userData?.role !== 'admin')) {
      toast.error('Access denied. Admin only.')
      router.push('/dashboard')
      return
    }

    const loadData = async () => {
      try {
        const [fetchedUsers, fetchedPending, fetchedApproved, fetchedOrders] = await Promise.all([
          getAllUsers(),
          getPendingWorkerApplications(),
          getApprovedWorkers(),
          getAllOrders(),
        ])
        
        if (fetchedUsers.length > 0) setUsers(fetchedUsers)
        if (fetchedPending.length > 0) setPendingWorkers(fetchedPending)
        setApprovedWorkers(fetchedApproved)
        if (fetchedOrders.length > 0) setOrders(fetchedOrders)
      } catch (error) {
        console.error('Error loading admin data:', error)
      } finally {
        setLoading(false)
      }
    }

    if (userData?.role === 'admin') {
      loadData()
    }
  }, [user, userData, authLoading, router])

  const handleWorkerAction = async () => {
    if (!selectedWorker || !actionType) return

    try {
      await updateWorkerStatus(selectedWorker.id, actionType === 'approve' ? 'approved' : 'rejected')
      toast.success(`Worker ${actionType === 'approve' ? 'approved' : 'rejected'} successfully!`)
      
      // Refresh data
      const [fetchedPending, fetchedApproved] = await Promise.all([
        getPendingWorkerApplications(),
        getApprovedWorkers(),
      ])
      setPendingWorkers(fetchedPending)
      setApprovedWorkers(fetchedApproved)
    } catch (error) {
      console.error('Error updating worker status:', error)
      toast.error('Failed to update worker status')
    } finally {
      setSelectedWorker(null)
      setActionType(null)
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading admin panel..." />
        </div>
        <Footer />
      </div>
    )
  }

  if (!user || userData?.role !== 'admin') return null

  // Calculate stats
  const totalRevenue = orders
    .filter(o => o.status === 'completed' && o.finalPrice)
    .reduce((sum, o) => sum + (o.finalPrice || 0), 0)
  const platformCommission = totalRevenue * 0.1 // 10% commission

  const stats = [
    { label: 'Total Users', value: users.length, icon: Users, color: 'text-blue-400' },
    { label: 'Active Workers', value: approvedWorkers.length, icon: Briefcase, color: 'text-green-400' },
    { label: 'Total Orders', value: orders.length, icon: ClipboardList, color: 'text-primary' },
    { label: 'Commission Earned', value: `${platformCommission.toFixed(0)} DZD`, icon: DollarSign, color: 'text-accent' },
  ]

  const statusColors: Record<string, string> = {
    pending: 'bg-yellow-500/20 text-yellow-400',
    accepted: 'bg-blue-500/20 text-blue-400',
    in_progress: 'bg-primary/20 text-primary',
    completed: 'bg-green-500/20 text-green-400',
    cancelled: 'bg-destructive/20 text-destructive',
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Shield className="h-8 w-8 text-primary" />
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">Manage users, workers, and platform activity</p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                      <p className="text-2xl font-bold mt-1">{stat.value}</p>
                    </div>
                    <stat.icon className={`h-8 w-8 ${stat.color}`} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Content */}
          <Tabs defaultValue="applications">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="applications">
                Applications ({pendingWorkers.length})
              </TabsTrigger>
              <TabsTrigger value="workers">Workers</TabsTrigger>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="orders">Orders</TabsTrigger>
            </TabsList>

            {/* Worker Applications */}
            <TabsContent value="applications" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pending Worker Applications</CardTitle>
                  <CardDescription>Review and approve worker applications</CardDescription>
                </CardHeader>
                <CardContent>
                  {pendingWorkers.length > 0 ? (
                    <div className="space-y-4">
                      {pendingWorkers.map((worker) => (
                        <Card key={worker.id} className="border-border/50">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-4">
                              <Avatar className="h-14 w-14">
                                <AvatarImage src={worker.profileImage} />
                                <AvatarFallback className="bg-primary text-primary-foreground text-lg">
                                  {worker.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between mb-2">
                                  <h3 className="font-semibold text-lg">{worker.name}</h3>
                                  <Badge variant="outline" className="bg-yellow-500/20 text-yellow-400">
                                    <Clock className="h-3 w-3 mr-1" />
                                    Pending
                                  </Badge>
                                </div>
                                <div className="grid md:grid-cols-2 gap-2 text-sm text-muted-foreground mb-3">
                                  <p>Email: {worker.email}</p>
                                  <p>Phone: {worker.phone}</p>
                                  <p>Experience: {worker.experience}</p>
                                  <p>Location: {worker.serviceArea.address}</p>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {worker.skills.map(skill => (
                                    <Badge key={skill} variant="secondary">{skill}</Badge>
                                  ))}
                                </div>
                                {worker.bio && (
                                  <p className="text-sm text-muted-foreground mb-3">{worker.bio}</p>
                                )}
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => {
                                      setSelectedWorker(worker)
                                      setActionType('approve')
                                    }}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={() => {
                                      setSelectedWorker(worker)
                                      setActionType('reject')
                                    }}
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground">No pending applications</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Approved Workers */}
            <TabsContent value="workers" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Approved Workers</CardTitle>
                  <CardDescription>All active workers on the platform</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Worker</TableHead>
                        <TableHead>Skills</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {approvedWorkers.map((worker) => (
                        <TableRow key={worker.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={worker.profileImage} />
                                <AvatarFallback>{worker.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{worker.name}</p>
                                <p className="text-xs text-muted-foreground">{worker.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {worker.skills.slice(0, 2).map(skill => (
                                <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-accent text-accent" />
                              {worker.rating.toFixed(1)}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={worker.availability ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}>
                              {worker.availability ? 'Available' : 'Busy'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Users */}
            <TabsContent value="users" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>All Users</CardTitle>
                  <CardDescription>Platform user management</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Wallet Balance</TableHead>
                        <TableHead>Joined</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((u) => {
                        const createdAt = u.createdAt instanceof Date 
                          ? u.createdAt 
                          : new Date((u.createdAt as { seconds: number }).seconds * 1000)
                        
                        return (
                          <TableRow key={u.id}>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <Avatar>
                                  <AvatarFallback>{u.name?.charAt(0) || 'U'}</AvatarFallback>
                                </Avatar>
                                <div>
                                  <p className="font-medium">{u.name}</p>
                                  <p className="text-xs text-muted-foreground">{u.email}</p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">{u.role}</Badge>
                            </TableCell>
                            <TableCell>{u.walletBalance?.toFixed(2) || '0.00'} DZD</TableCell>
                            <TableCell className="text-muted-foreground">
                              {formatDistanceToNow(createdAt, { addSuffix: true })}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Orders */}
            <TabsContent value="orders" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>All platform orders</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Service</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Payment</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="capitalize font-medium">{order.serviceType}</TableCell>
                          <TableCell>{order.customerName}</TableCell>
                          <TableCell>
                            <Badge className={statusColors[order.status]}>
                              {order.status.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {order.finalPrice ? `${order.finalPrice} DZD` : '-'}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {order.payWithCash ? 'Cash' : 'Wallet'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Confirmation Dialog */}
        <Dialog open={!!selectedWorker} onOpenChange={() => setSelectedWorker(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {actionType === 'approve' ? 'Approve Worker' : 'Reject Application'}
              </DialogTitle>
              <DialogDescription>
                {actionType === 'approve' 
                  ? `Are you sure you want to approve ${selectedWorker?.name} as a worker?`
                  : `Are you sure you want to reject ${selectedWorker?.name}'s application?`
                }
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedWorker(null)}>
                Cancel
              </Button>
              <Button 
                variant={actionType === 'approve' ? 'default' : 'destructive'}
                onClick={handleWorkerAction}
              >
                {actionType === 'approve' ? 'Approve' : 'Reject'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>

      <Footer />
    </div>
  )
}
