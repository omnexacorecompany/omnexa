/**
 * OMNEXA — Firestore Service (updated)
 *
 * Changes vs original:
 *  1. All demo Worker objects now use ServiceArea object (not plain string)
 *  2. acceptOffer() now fires notifyOfferAccepted / notifyOfferRejected
 *  3. updateWorkerStatus() now fires notifyApplicationApproved/Rejected
 *  4. createOrder() now sends notifyNewOrder to matching workers
 *  5. updateOrderStatus('completed') fires notifyOrderCompleted
 *  6. createWalletTransaction fires notifyWalletCredited for recharge
 */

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
import {
  User,
  Worker,
  Order,
  Offer,
  Review,
  WalletTransaction,
  WorkerApplicationStatus,
} from '@/lib/types'
import {
  notifyNewOrder,
  notifyNewOffer,
  notifyOfferAccepted,
  notifyOfferRejected,
  notifyOrderCompleted,
  notifyApplicationApproved,
  notifyApplicationRejected,
  notifyWalletCredited,
} from './notifications'

// ── Demo data ─────────────────────────────────────────────────────────────────
const demoWorkers: Worker[] = [
  {
    id: 'demo-worker-1',
    userId: 'demo-user-1',
    name: 'Ahmed Benali',
    email: 'ahmed@omnexa.com',
    phone: '+213 555 1234',
    profileImage: '/api/placeholder/150/150',
    skills: ['Painting', 'Decoration'],
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Algiers, Algeria', radius: 20 },
    bio: 'Professional painter with 10+ years of experience in residential and commercial projects.',
    portfolio: [],
    rating: 4.8,
    reviewCount: 127,
    availability: true,
    isPro: true,
    experience: '10 years',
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
    serviceArea: { lat: 35.6971, lng: -0.6308, address: 'Oran, Algeria', radius: 15 },
    bio: 'Licensed plumber specializing in repairs and installations.',
    portfolio: [],
    rating: 4.6,
    reviewCount: 89,
    availability: true,
    isPro: false,
    experience: '6 years',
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
    serviceArea: { lat: 36.3650, lng: 6.6147, address: 'Constantine, Algeria', radius: 25 },
    bio: 'Certified electrician for all your electrical needs.',
    portfolio: [],
    rating: 4.9,
    reviewCount: 203,
    availability: true,
    isPro: true,
    experience: '12 years',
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
    serviceArea: { lat: 36.7538, lng: 3.0588, address: 'Algiers, Algeria', radius: 10 },
    bio: 'Professional cleaning services for homes and offices.',
    portfolio: [],
    rating: 4.7,
    reviewCount: 156,
    availability: true,
    isPro: true,
    experience: '7 years',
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
    payWithCash: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

// ── Users ─────────────────────────────────────────────────────────────────────
export async function getUser(userId: string): Promise<User | null> {
  if (!isFirebaseConfigured || !db) return null
  const snap = await getDoc(doc(db, 'users', userId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as User
}

export async function getAllUsers(): Promise<User[]> {
  if (!isFirebaseConfigured || !db) return []
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as User))
}

// ── Workers ───────────────────────────────────────────────────────────────────
export async function getWorker(workerId: string): Promise<Worker | null> {
  if (!isFirebaseConfigured || !db) return demoWorkers.find((w) => w.id === workerId) || null
  const snap = await getDoc(doc(db, 'workers', workerId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Worker
}

export async function getApprovedWorkers(): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db) return demoWorkers
  const q = query(collection(db, 'workers'), where('applicationStatus', '==', 'approved'), orderBy('rating', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Worker))
}

export async function getWorkersBySkill(skill: string): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db)
    return demoWorkers.filter((w) => w.skills.some((s) => s.toLowerCase().includes(skill.toLowerCase())))
  const q = query(
    collection(db, 'workers'),
    where('applicationStatus', '==', 'approved'),
    where('skills', 'array-contains', skill),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Worker))
}

export async function getPendingWorkerApplications(): Promise<Worker[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(collection(db, 'workers'), where('applicationStatus', '==', 'pending'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Worker))
}

export async function updateWorkerStatus(workerId: string, status: WorkerApplicationStatus): Promise<void> {
  if (!isFirebaseConfigured || !db) return

  const workerRef = doc(db, 'workers', workerId)
  await updateDoc(workerRef, { applicationStatus: status, updatedAt: serverTimestamp() })

  const workerSnap = await getDoc(workerRef)
  if (!workerSnap.exists()) return
  const worker = workerSnap.data()

  if (status === 'approved') {
    await updateDoc(doc(db, 'users', worker.userId), { role: 'worker', updatedAt: serverTimestamp() })
    await notifyApplicationApproved(worker.userId)
  } else if (status === 'rejected') {
    await notifyApplicationRejected(worker.userId)
  }
}

export async function createWorkerApplication(
  data: Omit<Worker, 'id' | 'createdAt' | 'updatedAt'>,
): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-application'
  const ref = await addDoc(collection(db, 'workers'), {
    ...data,
    applicationStatus: 'pending',
    rating: 0,
    reviewCount: 0,
    isPro: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

// ── Orders ────────────────────────────────────────────────────────────────────
export async function createOrder(data: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-order-new'

  const ref = await addDoc(collection(db, 'orders'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })

  // Notify workers whose skills match the service type
  try {
    const workers = await getWorkersBySkill(data.serviceType)
    await Promise.all(workers.map((w) => notifyNewOrder(w.userId, data.serviceType, ref.id)))
  } catch (err) {
    console.warn('Could not send new-order notifications:', err)
  }

  return ref.id
}

export async function getOrder(orderId: string): Promise<Order | null> {
  if (!isFirebaseConfigured || !db) return demoOrders.find((o) => o.id === orderId) || null
  const snap = await getDoc(doc(db, 'orders', orderId))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Order
}

export async function getOrdersByCustomer(customerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return demoOrders.filter((o) => o.customerId === customerId)
  const q = query(collection(db, 'orders'), where('customerId', '==', customerId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order))
}

export async function getOrdersByWorker(workerId: string): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(collection(db, 'orders'), where('acceptedWorkerId', '==', workerId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order))
}

export async function getPendingOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return demoOrders.filter((o) => o.status === 'pending')
  const q = query(collection(db, 'orders'), where('status', '==', 'pending'), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order))
}

export async function getAllOrders(): Promise<Order[]> {
  if (!isFirebaseConfigured || !db) return demoOrders
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Order))
}

export async function updateOrderStatus(
  orderId: string,
  status: string,
  workerId?: string,
  workerName?: string,
  offerId?: string,
  price?: number,
): Promise<void> {
  if (!isFirebaseConfigured || !db) return

  const updateData: Record<string, unknown> = { status, updatedAt: serverTimestamp() }
  if (workerId) updateData.acceptedWorkerId = workerId
  if (workerName) updateData.acceptedWorkerName = workerName
  if (offerId) updateData.acceptedOfferId = offerId
  if (price) updateData.finalPrice = price
  if (status === 'completed') updateData.completedAt = serverTimestamp()

  await updateDoc(doc(db, 'orders', orderId), updateData)

  // Notify both parties when completed
  if (status === 'completed' && workerId) {
    const order = await getOrder(orderId)
    if (order) {
      await notifyOrderCompleted(order.customerId, workerId, order.serviceType, orderId)
    }
  }
}

// ── Offers ────────────────────────────────────────────────────────────────────
export async function createOffer(data: Omit<Offer, 'id' | 'createdAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-offer'
  const ref = await addDoc(collection(db, 'offers'), {
    ...data,
    status: 'pending',
    createdAt: serverTimestamp(),
  })

  // Notify the customer
  try {
    const order = await getOrder(data.orderId)
    if (order) await notifyNewOffer(order.customerId, data.workerName, data.orderId)
  } catch (err) {
    console.warn('Could not send new-offer notification:', err)
  }

  return ref.id
}

export async function getOffersByOrder(orderId: string): Promise<Offer[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(collection(db, 'offers'), where('orderId', '==', orderId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Offer))
}

export async function acceptOffer(
  offerId: string,
  orderId: string,
  workerId: string,
  workerName: string,
  price: number,
): Promise<void> {
  if (!isFirebaseConfigured || !db) return

  await updateDoc(doc(db, 'offers', offerId), { status: 'accepted' })
  await updateOrderStatus(orderId, 'accepted', workerId, workerName, offerId, price)

  // Get order info for notifications
  const order = await getOrder(orderId)
  const serviceType = order?.serviceType ?? 'service'

  // Reject other offers & notify their workers
  const othersQ = query(
    collection(db, 'offers'),
    where('orderId', '==', orderId),
    where('status', '==', 'pending'),
  )
  const others = await getDocs(othersQ)
  await Promise.all(
    others.docs
      .filter((d) => d.id !== offerId)
      .map(async (d) => {
        await updateDoc(doc(db, 'offers', d.id), { status: 'rejected' })
        await notifyOfferRejected(d.data().workerId, serviceType)
      }),
  )

  // Notify the accepted worker
  await notifyOfferAccepted(workerId, serviceType, orderId)
}

// ── Reviews ───────────────────────────────────────────────────────────────────
export async function createReview(data: Omit<Review, 'id' | 'createdAt'>): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-review'

  const ref = await addDoc(collection(db, 'reviews'), { ...data, createdAt: serverTimestamp() })

  // Recalculate worker rating
  const reviewsQ = query(collection(db, 'reviews'), where('workerId', '==', data.workerId))
  const reviews = await getDocs(reviewsQ)
  const totalRating = reviews.docs.reduce((sum, d) => sum + d.data().rating, 0) + data.rating
  const avgRating = totalRating / (reviews.docs.length + 1)

  await updateDoc(doc(db, 'workers', data.workerId), {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.docs.length + 1,
    updatedAt: serverTimestamp(),
  })

  return ref.id
}

export async function getReviewsByWorker(workerId: string): Promise<Review[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(collection(db, 'reviews'), where('workerId', '==', workerId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Review))
}

// ── Wallet ────────────────────────────────────────────────────────────────────
export async function createWalletTransaction(
  data: Omit<WalletTransaction, 'id' | 'createdAt'>,
): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-transaction'
  const ref = await addDoc(collection(db, 'transactions'), { ...data, createdAt: serverTimestamp() })

  // Notify user on wallet recharge
  if (data.type === 'recharge' && data.status === 'completed' && data.method) {
    await notifyWalletCredited(data.userId, data.amount, data.method)
  }

  return ref.id
}

export async function getWalletTransactions(userId: string): Promise<WalletTransaction[]> {
  if (!isFirebaseConfigured || !db) return []
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
    limit(50),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as WalletTransaction))
}

export async function updateWalletBalance(userId: string, amount: number): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  const snap = await getDoc(doc(db, 'users', userId))
  if (!snap.exists()) return
  const current = snap.data().walletBalance || 0
  await updateDoc(doc(db, 'users', userId), {
    walletBalance: current + amount,
    updatedAt: serverTimestamp(),
  })
}
