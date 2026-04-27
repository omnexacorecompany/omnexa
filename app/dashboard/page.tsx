'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { LoadingSpinner } from '@/components/loading-spinner'
import { OrderCard } from '@/components/order-card'
import { OfferCard } from '@/components/offer-card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/lib/auth-context'
import { Order, Offer, Worker } from '@/lib/types'
import { 
  getOrdersByCustomer, 
  getOrdersByWorker, 
  getPendingOrders,
  getOffersByOrder, 
  acceptOffer, 
  updateOrderStatus,
  createOffer,
  getWorker,
} from '@/services/firestore'
import { toast } from 'sonner'
import { 
  ClipboardList, 
  Wallet, 
  MapPin, 
  Phone, 
  Mail, 
  Plus,
  Send,
  Briefcase,
  CheckCircle,
  Clock,
} from 'lucide-react'

export default function DashboardPage() {
  const router = useRouter()
  const { user, userData, loading: authLoading, updateUserData } = useAuth()
  const [orders, setOrders] = useState<Order[]>([])
  const [pendingOrders, setPendingOrders] = useState<Order[]>([])
  const [workerProfile, setWorkerProfile] = useState<Worker | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [offers, setOffers] = useState<Offer[]>([])
  const [showOfferDialog, setShowOfferDialog] = useState(false)
  const [offerData, setOfferData] = useState({ price: '', time: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    const loadData = async () => {
      if (!user || !userData) return

      try {
        if (userData.role === 'customer') {
          const customerOrders = await getOrdersByCustomer(user.uid)
          setOrders(customerOrders)
        } else if (userData.role === 'worker') {
          const workerOrders = await getOrdersByWorker(user.uid)
          setOrders(workerOrders)
          
          const available = await getPendingOrders()
          setPendingOrders(available)
          
          const profile = await getWorker(user.uid)
          setWorkerProfile(profile)
        }
      } catch (error) {
        console.error('Error loading dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, userData, authLoading, router])

  const handleViewOffers = async (order: Order) => {
    setSelectedOrder(order)
    try {
      const orderOffers = await getOffersByOrder(order.id)
      setOffers(orderOffers)
    } catch (error) {
      console.error('Error loading offers:', error)
      toast.error('Failed to load offers')
    }
  }

  const handleAcceptOffer = async (offer: Offer) => {
    if (!selectedOrder) return
    
    try {
      await acceptOffer(offer.id, selectedOrder.id, offer.workerId, offer.workerName, offer.price)
      toast.success('Offer accepted! The worker has been notified.')
      setSelectedOrder(null)
      
      // Refresh orders
      if (user) {
        const customerOrders = await getOrdersByCustomer(user.uid)
        setOrders(customerOrders)
      }
    } catch (error) {
      console.error('Error accepting offer:', error)
      toast.error('Failed to accept offer')
    }
  }

  const handleSendOffer = async (order: Order) => {
    if (!user || !userData || !workerProfile) return
    
    setSubmitting(true)
    try {
      await createOffer({
        orderId: order.id,
        workerId: user.uid,
        workerName: userData.name,
        workerRating: workerProfile.rating,
        workerImage: workerProfile.profileImage,
        price: parseFloat(offerData.price),
        estimatedTime: offerData.time,
        message: offerData.message,
        status: 'pending',
      })
      
      toast.success('Offer sent successfully!')
      setShowOfferDialog(false)
      setOfferData({ price: '', time: '', message: '' })
      
      // Refresh pending orders
      const available = await getPendingOrders()
      setPendingOrders(available)
    } catch (error) {
      console.error('Error sending offer:', error)
      toast.error('Failed to send offer')
    } finally {
      setSubmitting(false)
    }
  }

  const handleMarkComplete = async (order: Order) => {
    try {
      const newStatus = order.status === 'accepted' ? 'in_progress' : 'completed'
      await updateOrderStatus(order.id, newStatus)
      toast.success(newStatus === 'in_progress' ? 'Work started!' : 'Order completed!')
      
      // Refresh orders
      if (user && userData) {
        if (userData.role === 'customer') {
          const customerOrders = await getOrdersByCustomer(user.uid)
          setOrders(customerOrders)
        } else {
          const workerOrders = await getOrdersByWorker(user.uid)
          setOrders(workerOrders)
        }
      }
    } catch (error) {
      console.error('Error updating order:', error)
      toast.error('Failed to update order')
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner size="lg" text="Loading dashboard..." />
        </div>
        <Footer />
      </div>
    )
  }

  if (!user || !userData) return null

  const activeOrders = orders.filter(o => o.status !== 'completed' && o.status !== 'cancelled')
  const completedOrders = orders.filter(o => o.status === 'completed')

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center">
                  <Avatar className="h-24 w-24 mb-4">
                    <AvatarImage src={user.photoURL || undefined} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                      {userData.name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <h2 className="text-xl font-bold">{userData.name}</h2>
                  <Badge className="mt-2 capitalize">{userData.role}</Badge>
                </div>
                
                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-primary" />
                    <span className="text-muted-foreground">{userData.email}</span>
                  </div>
                  {userData.phone && (
                    <div className="flex items-center gap-3 text-sm">
                      <Phone className="h-4 w-4 text-primary" />
                      <span className="text-muted-foreground">{userData.phone}</span>
                    </div>
                  )}
                  {userData.location?.address && (
                    <div className="flex items-center gap-3 text-sm">
                      <MapPin className="h-4 w-4 text-primary" />
                      <span className="text-muted-foreground">{userData.location.address}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Wallet Card */}
            <Card className="bg-gradient-to-br from-primary/20 to-accent/20 border-primary/30">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wallet className="h-5 w-5" />
                  Wallet Balance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-4">
                  {userData.walletBalance?.toFixed(2) || '0.00'} <span className="text-lg font-normal">DZD</span>
                </div>
                <Button className="w-full" asChild>
                  <Link href="/dashboard/wallet">
                    <Plus className="h-4 w-4 mr-2" />
                    Recharge Wallet
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Active Orders
                  </span>
                  <span className="font-bold text-lg">{activeOrders.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Completed
                  </span>
                  <span className="font-bold text-lg">{completedOrders.length}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {userData.role === 'customer' ? (
              <>
                <div className="flex items-center justify-between">
                  <h1 className="text-2xl font-bold">My Orders</h1>
                  <Button asChild>
                    <Link href="/order">
                      <Plus className="h-4 w-4 mr-2" />
                      New Order
                    </Link>
                  </Button>
                </div>

                <Tabs defaultValue="active">
                  <TabsList>
                    <TabsTrigger value="active">Active ({activeOrders.length})</TabsTrigger>
                    <TabsTrigger value="completed">Completed ({completedOrders.length})</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="active" className="space-y-4 mt-4">
                    {activeOrders.length > 0 ? (
                      activeOrders.map(order => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          showActions
                          onViewOffers={() => handleViewOffers(order)}
                          onMarkComplete={() => handleMarkComplete(order)}
                        />
                      ))
                    ) : (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <h3 className="font-semibold mb-2">No active orders</h3>
                          <p className="text-muted-foreground mb-4">Create your first order to get started</p>
                          <Button asChild>
                            <Link href="/order">Create Order</Link>
                          </Button>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="completed" className="space-y-4 mt-4">
                    {completedOrders.length > 0 ? (
                      completedOrders.map(order => (
                        <OrderCard key={order.id} order={order} />
                      ))
                    ) : (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <CheckCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <p className="text-muted-foreground">No completed orders yet</p>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            ) : userData.role === 'worker' ? (
              <>
                <Tabs defaultValue="available">
                  <TabsList>
                    <TabsTrigger value="available">Available Jobs ({pendingOrders.length})</TabsTrigger>
                    <TabsTrigger value="my-jobs">My Jobs ({orders.length})</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="available" className="space-y-4 mt-4">
                    {pendingOrders.length > 0 ? (
                      pendingOrders.map(order => (
                        <Card key={order.id}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <Badge variant="outline" className="capitalize">{order.serviceType}</Badge>
                                  {order.payWithCash && (
                                    <Badge variant="secondary">Cash Payment</Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground line-clamp-2">{order.description}</p>
                                <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                  <MapPin className="h-4 w-4" />
                                  {order.location.address || 'Location set'}
                                </div>
                              </div>
                              <Dialog open={showOfferDialog} onOpenChange={setShowOfferDialog}>
                                <DialogTrigger asChild>
                                  <Button size="sm" onClick={() => setSelectedOrder(order)}>
                                    <Send className="h-4 w-4 mr-2" />
                                    Send Offer
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Send Offer</DialogTitle>
                                    <DialogDescription>
                                      Submit your price and estimated time for this job
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="space-y-4 mt-4">
                                    <div className="space-y-2">
                                      <Label htmlFor="price">Price (DZD)</Label>
                                      <Input
                                        id="price"
                                        type="number"
                                        placeholder="Enter your price"
                                        value={offerData.price}
                                        onChange={(e) => setOfferData({ ...offerData, price: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="time">Estimated Time</Label>
                                      <Input
                                        id="time"
                                        placeholder="e.g., 2-3 hours"
                                        value={offerData.time}
                                        onChange={(e) => setOfferData({ ...offerData, time: e.target.value })}
                                      />
                                    </div>
                                    <div className="space-y-2">
                                      <Label htmlFor="message">Message (Optional)</Label>
                                      <Textarea
                                        id="message"
                                        placeholder="Add a message to the customer..."
                                        value={offerData.message}
                                        onChange={(e) => setOfferData({ ...offerData, message: e.target.value })}
                                      />
                                    </div>
                                    <Button 
                                      className="w-full" 
                                      onClick={() => selectedOrder && handleSendOffer(selectedOrder)}
                                      disabled={submitting || !offerData.price || !offerData.time}
                                    >
                                      {submitting ? <Spinner className="h-5 w-5" /> : 'Submit Offer'}
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <h3 className="font-semibold mb-2">No available jobs</h3>
                          <p className="text-muted-foreground">Check back later for new opportunities</p>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="my-jobs" className="space-y-4 mt-4">
                    {orders.length > 0 ? (
                      orders.map(order => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          showActions
                          isWorkerView
                          onMarkComplete={() => handleMarkComplete(order)}
                        />
                      ))
                    ) : (
                      <Card>
                        <CardContent className="p-8 text-center">
                          <ClipboardList className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <h3 className="font-semibold mb-2">No jobs yet</h3>
                          <p className="text-muted-foreground">Send offers to customers to get your first job</p>
                        </CardContent>
                      </Card>
                    )}
                  </TabsContent>
                </Tabs>
              </>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <h3 className="font-semibold mb-2">Welcome, Admin!</h3>
                  <p className="text-muted-foreground mb-4">Go to the admin panel to manage the platform</p>
                  <Button asChild>
                    <Link href="/admin">Go to Admin Panel</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Offers Dialog for Customers */}
        {selectedOrder && userData.role === 'customer' && (
          <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Offers for your {selectedOrder.serviceType} job</DialogTitle>
                <DialogDescription>
                  Review and accept the best offer from workers
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4 max-h-[400px] overflow-y-auto">
                {offers.length > 0 ? (
                  offers.map(offer => (
                    <OfferCard
                      key={offer.id}
                      offer={offer}
                      showActions
                      onAccept={() => handleAcceptOffer(offer)}
                    />
                  ))
                ) : (
                  <div className="text-center py-8">
                    <Clock className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">No offers yet. Workers will send offers soon!</p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        )}
      </main>

      <Footer />
    </div>
  )
}
