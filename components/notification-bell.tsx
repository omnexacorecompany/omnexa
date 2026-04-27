'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useAuth } from '@/lib/auth-context'
import { useNotifications } from '@/hooks/use-realtime'
import { markNotificationRead, markAllNotificationsRead } from '@/services/notifications'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'

// Icon per notification type
const TYPE_ICONS: Record<string, string> = {
  new_order: '📋',
  new_offer: '💬',
  offer_accepted: '✅',
  offer_rejected: '❌',
  order_completed: '🎉',
  application_approved: '✅',
  application_rejected: '❌',
  wallet_credited: '💰',
}

export function NotificationBell() {
  const { user, userData } = useAuth()
  const [open, setOpen] = useState(false)

  // Use real-time hook — null-safe: no userId → empty list
  const { notifications, unreadCount, loading } = useNotifications(user?.uid ?? userData?.id)

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen)
  }

  const handleClick = async (notifId: string, href?: string) => {
    await markNotificationRead(notifId)
    setOpen(false)
  }

  const handleMarkAllRead = async () => {
    const uid = user?.uid ?? userData?.id
    if (uid) await markAllNotificationsRead(uid)
  }

  if (!user && !userData) return null

  return (
    <DropdownMenu open={open} onOpenChange={handleOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative h-9 w-9">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-destructive text-destructive-foreground"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 p-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <span className="font-semibold text-sm">Notifications</span>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-xs text-primary hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>

        {/* List */}
        <ScrollArea className="max-h-[360px]">
          {loading ? (
            <div className="py-8 text-center text-sm text-muted-foreground">Loading…</div>
          ) : notifications.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
              No notifications yet
            </div>
          ) : (
            <div className="divide-y divide-border">
              {notifications.map((n) => {
                const createdAt =
                  n.createdAt instanceof Date
                    ? n.createdAt
                    : new Date((n.createdAt as { seconds: number }).seconds * 1000)

                const inner = (
                  <div
                    className={cn(
                      'flex gap-3 px-4 py-3 transition-colors hover:bg-accent cursor-pointer',
                      !n.read && 'bg-primary/5',
                    )}
                    onClick={() => handleClick(n.id, n.href)}
                  >
                    <span className="text-xl leading-none mt-0.5">
                      {TYPE_ICONS[n.type] ?? '🔔'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className={cn('text-sm font-medium', !n.read && 'font-semibold')}>
                        {n.title}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{n.body}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    {!n.read && (
                      <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />
                    )}
                  </div>
                )

                return n.href ? (
                  <Link key={n.id} href={n.href}>
                    {inner}
                  </Link>
                ) : (
                  <div key={n.id}>{inner}</div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
