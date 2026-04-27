'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase'
import { User, UserRole } from './types'

// Demo user for preview mode
const demoUser: User = {
  id: 'demo-user',
  email: 'demo@omnexa.com',
  name: 'Demo User',
  role: 'customer',
  phone: '+213 555 0123',
  walletBalance: 5000,
  createdAt: new Date(),
  updatedAt: new Date(),
}

interface AuthContextType {
  user: FirebaseUser | null
  userData: User | null
  loading: boolean
  isDemo: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<void>
  signInWithGoogle: (role?: UserRole) => Promise<void>
  logout: () => Promise<void>
  updateUserData: (data: Partial<User>) => Promise<void>
  enableDemoMode: (role?: UserRole) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [userData, setUserData] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      // Firebase not configured - stay in loading false state
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser && db) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
          if (userDoc.exists()) {
            setUserData({ id: userDoc.id, ...userDoc.data() } as User)
          }
        } catch (error) {
          console.error('Error fetching user data:', error)
        }
      } else {
        setUserData(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const enableDemoMode = (role: UserRole = 'customer') => {
    setIsDemo(true)
    setUserData({ ...demoUser, role })
    setLoading(false)
  }

  const signIn = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      // Demo mode fallback
      enableDemoMode()
      return
    }
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string, name: string, role: UserRole) => {
    if (!isFirebaseConfigured || !auth || !db) {
      enableDemoMode(role)
      return
    }
    const result = await createUserWithEmailAndPassword(auth, email, password)
    await updateProfile(result.user, { displayName: name })
    
    const newUser: Omit<User, 'id'> = {
      email,
      name,
      role,
      walletBalance: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    
    await setDoc(doc(db, 'users', result.user.uid), {
      ...newUser,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  }

  const signInWithGoogle = async (role: UserRole = 'customer') => {
    if (!isFirebaseConfigured || !auth || !db || !googleProvider) {
      enableDemoMode(role)
      return
    }
    const result = await signInWithPopup(auth, googleProvider)
    const userDoc = await getDoc(doc(db, 'users', result.user.uid))
    
    if (!userDoc.exists()) {
      const newUser: Omit<User, 'id'> = {
        email: result.user.email || '',
        name: result.user.displayName || '',
        role,
        walletBalance: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      
      await setDoc(doc(db, 'users', result.user.uid), {
        ...newUser,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    }
  }

  const logout = async () => {
    if (isDemo) {
      setIsDemo(false)
      setUserData(null)
      return
    }
    if (auth) {
      await signOut(auth)
    }
    setUserData(null)
  }

  const updateUserData = async (data: Partial<User>) => {
    if (isDemo) {
      setUserData(prev => prev ? { ...prev, ...data } : null)
      return
    }
    if (!user || !db) return
    await setDoc(doc(db, 'users', user.uid), { ...data, updatedAt: serverTimestamp() }, { merge: true })
    setUserData(prev => prev ? { ...prev, ...data } : null)
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      userData, 
      loading, 
      isDemo,
      signIn, 
      signUp, 
      signInWithGoogle, 
      logout, 
      updateUserData,
      enableDemoMode 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
