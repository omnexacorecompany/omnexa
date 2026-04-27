import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { User, Worker, Order, Offer, Review, WalletTransaction, WorkerApplicationStatus } from '@/lib/types'

// Demo data for preview mode
const demoWorkers: Worker[] = [
  {
    id: 'demo-worker-1',
    userId: 'demo-user-1',
    name: 'Ahmed Benali',
    email: 'ahmed@omnexa.com',
    phone: '+213 555 1234',
    profileImage: '/api/placeholder/150/150',
    skills: ['Painting', 'Decoration'],
    serviceArea: 'Algiers',
    bio: 'Professional painter with 10+ years of experience in residential and commercial projects.',
    portfolio: [],
    rating: 4.8,
    reviewCount: 127,
    availability: true,
    isPro: true,
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'demo-worker-2',
    userId: 'demo-user-2',
    name: 'Karim Mansouri',
    email: 'karim@omnexa.com',
    phone: '+213 555 5678',
    profileImage: '/api/placeholder/150/150',
    skills: ['Plumbing', 'Heating'],
    serviceArea: 'Oran',
    bio: 'Licensed plumber specializing in repairs and installations.',
    portfolio: [],
    rating: 4.6,
    reviewCount: 89,
    availability: true,
    isPro: false,
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'demo-worker-3',
    userId: 'demo-user-3',
    name: 'Mohamed Saidi',
    email: 'mohamed@omnexa.com',
    phone: '+213 555 9012',
    profileImage: '/api/placeholder/150/150',
    skills: ['Electricity', 'Installation'],
    serviceArea: 'Constantine',
    bio: 'Certified electrician for all your electrical needs.',
    portfolio: [],
    rating: 4.9,
    reviewCount: 203,
    availability: true,
    isPro: true,
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'demo-worker-4',
    userId: 'demo-user-4',
    name: 'Fatima Zerhouni',
    email: 'fatima@omnexa.com',
    phone: '+213 555 3456',
    profileImage: '/api/placeholder/150/150',
    skills: ['Cleaning', 'Organization'],
    serviceArea: 'Algiers',
    bio: 'Professional cleaning services for homes and offices.',
    portfolio: [],
    rating: 4.7,
    reviewCount: 156,
    availability: true,
    isPro: true,
    applicationStatus: 'approved',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const demoOrders: Order[] = [
  {
    id: 'demo-order-1',
    customerId: 'demo-user',
    customerName: 'Demo User',
    serviceType: 'Painting',
    description: 'Need to paint 2 bedrooms',
    status: 'pending',
    location: { lat: 36.7538, lng: 3.0588, address: 'Algiers, Algeria' },
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const demoReviews: Review[] = [
  {
    id: 'demo-review-1',
    orderId: 'demo-order-1',
    workerId: 'demo-worker-1',
    customerId: 'demo-customer-1',
    customerName: 'Yacine M.',
    rating: 5,
    comment: 'Excellent work! Very professional and on time.',
    createdAt: new Date(),
  },
  {
    id: 'demo-review-2',
    orderId: 'demo-order-2',
    workerId: 'demo-worker-1',
    customerId: 'demo-customer-2',
    customerName: 'Sarah K.',
    rating: 4,
    comment: 'Good job overall, would recommend.',
    createdAt: new Date(Date.now() - 86400000),
  },
]

// Users
export async function getUser(userId: string): Promise<User | null> {
  if (!isFirebaseConfigured || !db) return null
  const docRef = doc(db, 'users', userId)
  const docSnap = await getDoc(docRef)
  if (!docSnap.exists()) return null
  return { id: docSnap.id, ...docSnap.data() } as User
}

export async function getAllUsers(): Promise<User[]> {
  if (!isFirebaseConfigured || !db) return []
  const querySnapshot = await getDocs(collection(db, 'users'))
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User))
}

// Workers
export async function getWorker(workerId: string): Promise<Worker | null> {
  if (!isFirebaseConfigured || !db) {
    return demoWorkers.find(w => w.id === workerId) || null
  }
  const docRef = doc(db, 'workers', workerId)
  const docSnap = await getDoc(docRef)
  if (!docSnap.exists()) return null
  return { id: docSnap.id, ...docSnap.data() } as Worker
}

export async function getApprovedWorkers(): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db) {
    return demoWorkers
  }
  const q = query(
    collection(db, 'workers'),
    where('applicationStatus', '==', 'approved'),
    orderBy('rating', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Worker))
}

export async function getWorkersBySkill(skill: string): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db) {
    return demoWorkers.filter(w => w.skills.some(s => s.toLowerCase().includes(skill.toLowerCase())))
  }
  const q = query(
    collection(db, 'workers'),
    where('applicationStatus', '==', 'approved'),
    where('skills', 'array-contains', skill)
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Worker))
}

export async function getPendingWorkerApplications(): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'workers'),
    where('applicationStatus', '==', 'pending')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Worker))
}

export async function updateWorkerStatus(workerId: string, status: WorkerApplicationStatus): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  const workerRef = doc(db, 'workers', workerId)
  await updateDoc(workerRef, { applicationStatus: status, updatedAt: serverTimestamp() })
  
  if (status === 'approved') {
    const workerDoc = await getDoc(workerRef)
    if (workerDoc.exists()) {
      const worker = workerDoc.data()
      await updateDoc(doc(db, 'users', worker.userId), { role: 'worker', updatedAt: serverTimestamp() })
    }
  }
}

export async function createWorkerApplication(data: Omit<Worker, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-application'
  const docRef = await addDoc(collection(db, 'workers'), {
    ...data,
    applicationStatus: 'pending',
    rating: 0,
    reviewCount: 0,
    isPro: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

// Orders
export async function createOrder(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-order-new'
  const docRef = await addDoc(collection(db, 'orders'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return docRef.id
}

export async function getOrder(orderId: string): Promise<Order | null> {
  if (!isFirebaseConfigured || !db) {
    return demoOrders.find(o => o.id === orderId) || null
  }
  const docRef = doc(db, 'orders', orderId)
  const docSnap = await getDoc(docRef)
  if (!docSnap.exists()) return null
  return { id: docSnap.id, ...docSnap.data() } as Order
}

export async function getOrdersByCustomer(customerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) {
    return demoOrders.filter(o => o.customerId === customerId)
  }
  const q = query(
    collection(db, 'orders'),
    where('customerId', '==', customerId),
    orderBy('createdAt', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order))
}

export async function getOrdersByWorker(workerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'orders'),
    where('acceptedWorkerId', '==', workerId),
    orderBy('createdAt', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order))
}

export async function getPendingOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) {
    return demoOrders.filter(o => o.status === 'pending')
  }
  const q = query(
    collection(db, 'orders'),
    where('status', '==', 'pending'),
    orderBy('createdAt', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order))
}

export async function getAllOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return demoOrders
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order))
}

export async function updateOrderStatus(orderId: string, status: string, workerId?: string, workerName?: string, offerId?: string, price?: number): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  const updateData: Record<string, unknown> = { status, updatedAt: serverTimestamp() }
  if (workerId) updateData.acceptedWorkerId = workerId
  if (workerName) updateData.acceptedWorkerName = workerName
  if (offerId) updateData.acceptedOfferId = offerId
  if (price) updateData.finalPrice = price
  if (status === 'completed') updateData.completedAt = serverTimestamp()
  
  await updateDoc(doc(db, 'orders', orderId), updateData)
}

// Offers
export async function createOffer(data: Omit<Offer, 'id' | 'createdAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-offer'
  const docRef = await addDoc(collection(db, 'offers'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

export async function getOffersByOrder(orderId: string): Promise<Offer[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'offers'),
    where('orderId', '==', orderId),
    orderBy('createdAt', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Offer))
}

export async function acceptOffer(offerId: string, orderId: string, workerId: string, workerName: string, price: number): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  await updateDoc(doc(db, 'offers', offerId), { status: 'accepted' })
  await updateOrderStatus(orderId, 'accepted', workerId, workerName, offerId, price)
  
  const offersQuery = query(
    collection(db, 'offers'),
    where('orderId', '==', orderId),
    where('status', '==', 'pending')
  )
  const otherOffers = await getDocs(offersQuery)
  for (const offerDoc of otherOffers.docs) {
    if (offerDoc.id !== offerId) {
      await updateDoc(doc(db, 'offers', offerDoc.id), { status: 'rejected' })
    }
  }
}

// Reviews
export async function createReview(data: Omit<Review, 'id' | 'createdAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-review'
  const docRef = await addDoc(collection(db, 'reviews'), {
    ...data,
    createdAt: serverTimestamp(),
  })
  
  const reviewsQuery = query(
    collection(db, 'reviews'),
    where('workerId', '==', data.workerId)
  )
  const reviews = await getDocs(reviewsQuery)
  const totalRating = reviews.docs.reduce((sum, doc) => sum + doc.data().rating, 0) + data.rating
  const avgRating = totalRating / (reviews.docs.length + 1)
  
  await updateDoc(doc(db, 'workers', data.workerId), {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.docs.length + 1,
    updatedAt: serverTimestamp(),
  })
  
  return docRef.id
}

export async function getReviewsByWorker(workerId: string): Promise<Review[]> {
  if (!isFirebaseConfigured || !db) {
    return demoReviews.filter(r => r.workerId === workerId)
  }
  const q = query(
    collection(db, 'reviews'),
    where('workerId', '==', workerId),
    orderBy('createdAt', 'desc')
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Review))
}

// Wallet
export async function createWalletTransaction(data: Omit<WalletTransaction, 'id' | 'createdAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-transaction'
  const docRef = await addDoc(collection(db, 'transactions'), {
    ...data,
    createdAt: serverTimestamp(),
  })
  return docRef.id
}

export async function getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50)
  )
  const querySnapshot = await getDocs(q)
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WalletTransaction))
}

export async function updateWalletBalance(userId: string, amount: number): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  const userDoc = await getDoc(doc(db, 'users', userId))
  if (!userDoc.exists()) return
  
  const currentBalance = userDoc.data().walletBalance || 0
  await updateDoc(doc(db, 'users', userId), {
    walletBalance: currentBalance + amount,
    updatedAt: serverTimestamp(),
  })
}
