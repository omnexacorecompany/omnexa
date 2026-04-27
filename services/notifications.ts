/**
 * OMNEXA — Notification Service
 *
 * Writes notification documents to Firestore.
 * The useNotifications() hook in use-realtime.ts picks them up instantly.
 *
 * Call these functions from the same place you update orders / offers / etc.
 */

import { collection, addDoc, updateDoc, doc, serverTimestamp, writeBatch, query, where, getDocs } from 'firebase/firestore'
import { db, isFirebaseConfigured } from '@/lib/firebase'
import { NotificationType, Notification } from '@/lib/types'

// ── Internal helper ───────────────────────────────────────────────────────────
async function push(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  href?: string,
): Promise<string> {
  if (!isFirebaseConfigured || !db) return 'demo-notif'

  const ref = await addDoc(collection(db, 'notifications'), {
    userId,
    type,
    title,
    body,
    read: false,
    href: href ?? null,
    createdAt: serverTimestamp(),
  })
  return ref.id
}

// ── Public API ────────────────────────────────────────────────────────────────

/** Notify a worker that a new order matching their skills was posted */
export async function notifyNewOrder(workerId: string, serviceType: string, orderId: string) {
  return push(
    workerId,
    'new_order',
    'New Order Available',
    `A new ${serviceType} job was posted near your area.`,
    `/dashboard`,
  )
}

/** Notify the customer that a worker submitted an offer */
export async function notifyNewOffer(customerId: string, workerName: string, orderId: string) {
  return push(
    customerId,
    'new_offer',
    'New Offer Received',
    `${workerName} submitted an offer on your order.`,
    `/dashboard`,
  )
}

/** Notify the worker that their offer was accepted */
export async function notifyOfferAccepted(workerId: string, serviceType: string, orderId: string) {
  return push(
    workerId,
    'offer_accepted',
    'Offer Accepted 🎉',
    `Your offer for the ${serviceType} job was accepted! Get ready to work.`,
    `/dashboard`,
  )
}

/** Notify the worker that their offer was rejected */
export async function notifyOfferRejected(workerId: string, serviceType: string) {
  return push(
    workerId,
    'offer_rejected',
    'Offer Not Selected',
    `Your offer for the ${serviceType} job was not selected this time.`,
  )
}

/** Notify both parties when an order is marked completed */
export async function notifyOrderCompleted(customerId: string, workerId: string, serviceType: string, orderId: string) {
  await Promise.all([
    push(customerId, 'order_completed', 'Order Completed', `Your ${serviceType} order has been completed. Please leave a review!`, `/dashboard`),
    push(workerId,   'order_completed', 'Job Completed',   `The ${serviceType} job was marked as completed. Great work!`, `/dashboard`),
  ])
}

/** Notify a worker applicant of admin approval */
export async function notifyApplicationApproved(userId: string) {
  return push(
    userId,
    'application_approved',
    'Application Approved ✅',
    'Congratulations! Your worker application has been approved. You can now receive orders.',
    '/dashboard',
  )
}

/** Notify a worker applicant of admin rejection */
export async function notifyApplicationRejected(userId: string) {
  return push(
    userId,
    'application_rejected',
    'Application Not Approved',
    'Unfortunately your worker application was not approved at this time. You may re-apply.',
  )
}

/** Notify a user that their wallet was credited */
export async function notifyWalletCredited(userId: string, amount: number, method: string) {
  return push(
    userId,
    'wallet_credited',
    'Wallet Recharged 💰',
    `${amount.toFixed(2)} DZD was added to your wallet via ${method}.`,
    '/dashboard/wallet',
  )
}

// ── Mark as read ──────────────────────────────────────────────────────────────

/** Mark a single notification as read */
export async function markNotificationRead(notificationId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return
  await updateDoc(doc(db, 'notifications', notificationId), { read: true })
}

/** Mark ALL unread notifications for a user as read */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  if (!isFirebaseConfigured || !db) return

  const q = query(
    collection(db, 'notifications'),
    where('userId', '==', userId),
    where('read', '==', false),
  )
  const snap = await getDocs(q)
  if (snap.empty) return

  const batch = writeBatch(db)
  snap.docs.forEach((d) => batch.update(d.ref, { read: true }))
  await batch.commit()
}
