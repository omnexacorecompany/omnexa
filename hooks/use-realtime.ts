'use client'

/**
 * OMNEXA — Real-time Firestore Hooks
 *
 * These hooks use onSnapshot (WebSocket-backed) instead of getDocs so that
 * the UI updates automatically without any manual refresh.
 *
 * Usage:
 *   const { data: orders, loading, error } = useOrdersByCustomer(userId)
 */

import { useEffect, useRef, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  DocumentData,
  QuerySnapshot,
  Unsubscribe,
} from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { Order, Offer, Worker, Review, WalletTransaction, Notification } from '@/lib/types'

// ── Generic helper ────────────────────────────────────────────────────────────
function useCollection<T>(
  buildQuery: (() => ReturnType<typeof query>) | null,
  transform: (snap: QuerySnapshot<DocumentData>) => T[],
  fallback: T[] = [],
): { data: T[]; loading: boolean; error: string | null } {
  const [data, setData] = useState<T[]>(fallback)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const unsubRef = useRef<Unsubscribe | null>(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !buildQuery) {
      setLoading(false)
      return
    }

    const q = buildQuery()
    unsubRef.current = onSnapshot(
      q,
      (snap) => {
        setData(transform(snap))
        setLoading(false)
        setError(null)
      },
      (err) => {
        console.error('onSnapshot error:', err)
        setError(err.message)
        setLoading(false)
      },
    )

    return () => {
      unsubRef.current?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { data, loading, error }
}

// ── Mapper helpers ────────────────────────────────────────────────────────────
function mapDocs<T>(snap: QuerySnapshot<DocumentData>): T[] {
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T))
}

// ── Orders ────────────────────────────────────────────────────────────────────

/** Live orders for a customer */
export function useOrdersByCustomer(customerId: string | undefined) {
  return useCollection<Order>(
    customerId && db
      ? () =>
          query(
            collection(db!, 'orders'),
            where('customerId', '==', customerId),
            orderBy('createdAt', 'desc'),
          )
      : null,
    mapDocs,
  )
}

/** Live orders assigned to a worker */
export function useOrdersByWorker(workerId: string | undefined) {
  return useCollection<Order>(
    workerId && db
      ? () =>
          query(
            collection(db!, 'orders'),
            where('acceptedWorkerId', '==', workerId),
            orderBy('createdAt', 'desc'),
          )
      : null,
    mapDocs,
  )
}

/** Live list of pending (unassigned) orders — shown to workers */
export function usePendingOrders() {
  return useCollection<Order>(
    db
      ? () =>
          query(
            collection(db!, 'orders'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc'),
            limit(50),
          )
      : null,
    mapDocs,
  )
}

// ── Offers ────────────────────────────────────────────────────────────────────

/** Live offers for a specific order — updates as workers submit bids */
export function useOffersByOrder(orderId: string | undefined) {
  return useCollection<Offer>(
    orderId && db
      ? () =>
          query(
            collection(db!, 'offers'),
            where('orderId', '==', orderId),
            orderBy('createdAt', 'desc'),
          )
      : null,
    mapDocs,
  )
}

// ── Workers ───────────────────────────────────────────────────────────────────

/** Live list of all approved workers */
export function useApprovedWorkers() {
  return useCollection<Worker>(
    db
      ? () =>
          query(
            collection(db!, 'workers'),
            where('applicationStatus', '==', 'approved'),
            orderBy('rating', 'desc'),
          )
      : null,
    mapDocs,
  )
}

/** Live list of pending worker applications (admin use) */
export function usePendingWorkerApplications() {
  return useCollection<Worker>(
    db
      ? () =>
          query(
            collection(db!, 'workers'),
            where('applicationStatus', '==', 'pending'),
            orderBy('createdAt', 'desc'),
          )
      : null,
    mapDocs,
  )
}

// ── Reviews ───────────────────────────────────────────────────────────────────

/** Live reviews for a worker profile */
export function useReviewsByWorker(workerId: string | undefined) {
  return useCollection<Review>(
    workerId && db
      ? () =>
          query(
            collection(db!, 'reviews'),
            where('workerId', '==', workerId),
            orderBy('createdAt', 'desc'),
          )
      : null,
    mapDocs,
  )
}

// ── Wallet transactions ───────────────────────────────────────────────────────

/** Live wallet transactions for a user */
export function useWalletTransactions(userId: string | undefined) {
  return useCollection<WalletTransaction>(
    userId && db
      ? () =>
          query(
            collection(db!, 'transactions'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(50),
          )
      : null,
    mapDocs,
  )
}

// ── Notifications ─────────────────────────────────────────────────────────────

/** Live notifications for the current user — newest first */
export function useNotifications(userId: string | undefined) {
  const { data, loading, error } = useCollection<Notification>(
    userId && db
      ? () =>
          query(
            collection(db!, 'notifications'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(30),
          )
      : null,
    mapDocs,
  )

  const unreadCount = data.filter((n) => !n.read).length

  return { notifications: data, unreadCount, loading, error }
}

// ── Single document ───────────────────────────────────────────────────────────

/** Live single order document */
export function useOrder(orderId: string | undefined) {
  const [data, setData] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !orderId) {
      setLoading(false)
      return
    }

    const unsub = onSnapshot(
      doc(db, 'orders', orderId),
      (snap) => {
        if (snap.exists()) {
          setData({ id: snap.id, ...snap.data() } as Order)
        } else {
          setData(null)
        }
        setLoading(false)
      },
      (err) => {
        setError(err.message)
        setLoading(false)
      },
    )

    return () => unsub()
  }, [orderId])

  return { data, loading, error }
}
