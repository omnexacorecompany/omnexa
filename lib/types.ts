export type UserRole = 'customer' | 'worker' | 'admin'

export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled'

export type WorkerApplicationStatus = 'pending' | 'approved' | 'rejected'

export interface User {
  id: string
  email: string
  name: string
  phone?: string
  role: UserRole
  location?: {
    lat: number
    lng: number
    address?: string
  }
  walletBalance: number
  createdAt: Date
  updatedAt: Date
}

export interface Worker {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  profileImage?: string
  skills: string[]
  serviceArea: {
    lat: number
    lng: number
    address: string
    radius: number
  }
  portfolio: string[]
  rating: number
  reviewCount: number
  availability: boolean
  isPro: boolean
  experience: string
  bio?: string
  applicationStatus: WorkerApplicationStatus
  createdAt: Date
  updatedAt: Date
}

export interface ServiceCategory {
  id: string
  name: string
  icon: string
  description: string
  isActive: boolean
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  serviceType: string
  description: string
  images?: string[]
  location: {
    lat: number
    lng: number
    address: string
  }
  status: OrderStatus
  acceptedWorkerId?: string
  acceptedWorkerName?: string
  acceptedOfferId?: string
  finalPrice?: number
  payWithCash: boolean
  createdAt: Date
  updatedAt: Date
  completedAt?: Date
}

export interface Offer {
  id: string
  orderId: string
  workerId: string
  workerName: string
  workerRating: number
  workerImage?: string
  price: number
  estimatedTime: string
  message?: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: Date
}

export interface Review {
  id: string
  orderId: string
  workerId: string
  customerId: string
  customerName: string
  rating: number
  comment: string
  createdAt: Date
}

export interface WalletTransaction {
  id: string
  userId: string
  type: 'recharge' | 'payment' | 'commission' | 'refund'
  amount: number
  method?: 'CCP' | 'BaridiMob' | 'Edahabia' | 'QR'
  status: 'pending' | 'completed' | 'failed'
  description: string
  createdAt: Date
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'painting', name: 'Painting', icon: 'paintbrush', description: 'Interior & exterior painting', isActive: true },
  { id: 'plumbing', name: 'Plumbing', icon: 'wrench', description: 'Pipe repairs & installations', isActive: true },
  { id: 'electricity', name: 'Electricity', icon: 'zap', description: 'Electrical work & repairs', isActive: true },
  { id: 'cleaning', name: 'Cleaning', icon: 'sparkles', description: 'Home & office cleaning', isActive: true },
  { id: 'carpentry', name: 'Carpentry', icon: 'hammer', description: 'Wood work & furniture', isActive: true },
  { id: 'hvac', name: 'HVAC', icon: 'thermometer', description: 'Heating & cooling systems', isActive: true },
  { id: 'moving', name: 'Moving', icon: 'truck', description: 'Moving & transportation', isActive: true },
  { id: 'gardening', name: 'Gardening', icon: 'flower', description: 'Garden maintenance', isActive: true },
]
