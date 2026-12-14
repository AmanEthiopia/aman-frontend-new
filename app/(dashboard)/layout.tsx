"use client"

import type { ReactNode } from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Settings, Bell } from "lucide-react"
import { Home, Calendar, Map, MessageSquare, Heart } from "@/components/brand/icons"
import { cn } from "@/lib/utils"
import { getMediaUrl } from "@/lib/utils/media"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { useAuth } from "@/contexts/auth-context"
import { getConversations } from "@/lib/api/messages"
import { getUnreadCount } from "@/lib/api/notifications"
import { Footer } from "@/components/ui/footer"
import { AlgaAleWordmark } from "@/components/brand/alga-ale-logo"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { userProfile, isAuthenticated } = useAuth()
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [unreadNotifs, setUnreadNotifs] = useState(0)

  // Redirect providers away from traveler dashboard
  useEffect(() => {
    if (userProfile?.role?.is_provider) {
      router.replace("/provider")
    }
  }, [userProfile, router])

  // Fetch unread message count
  useEffect(() => {
    async function fetchCounts() {
      if (!isAuthenticated) return
      try {
        const response = await getConversations()
        const conversations = response?.data ?? []
        const total = conversations.reduce((sum, c) => sum + (c?.unread_count || 0), 0)
        setUnreadMessages(total)
      } catch {
        setUnreadMessages(0)
      }
      try {
        const count = await getUnreadCount()
        setUnreadNotifs(count)
      } catch {
        setUnreadNotifs(0)
      }
    }
    fetchCounts()
    const interval = setInterval(fetchCounts, 30000)
    return () => clearInterval(interval)
  }, [isAuthenticated])

  const navItems = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/bookings", label: "Bookings", icon: Calendar },
    { href: "/itinerary", label: "Itinerary", icon: Map },
    { href: "/messages", label: "Messages", icon: MessageSquare, badge: unreadMessages },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
  ]

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-muted">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto flex h-16 items-center justify-between px-4">
            <Link href="/" className="flex items-center gap-2" aria-label="Alga Alle home">
              <AlgaAleWordmark size={30} />
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn("h-10 gap-2 px-3.5 [&_svg]:text-muted-foreground", isActive && "bg-accent text-primary hover:text-primary [&_svg]:text-primary")}
                    >
                      <Icon className="size-5" />
                      {item.label}
                      {item.badge !== undefined && item.badge > 0 && (
                        <Badge variant="destructive" className="h-5 min-w-5 px-1.5">
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                )
              })}
            </nav>

            <div className="flex items-center gap-2">
              <Link href="/notifications">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadNotifs > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-bold text-destructive-foreground">
                      {unreadNotifs > 99 ? "99+" : unreadNotifs}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/settings">
                <Button variant="ghost" size="icon">
                  <Settings className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/settings">
                <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-transparent transition-all hover:ring-primary/20">
                  <AvatarImage src={getMediaUrl(userProfile?.profile?.profile_photo) || undefined} />
                  <AvatarFallback>{userProfile?.user?.first_name?.charAt(0) || "U"}</AvatarFallback>
                </Avatar>
              </Link>
            </div>
          </div>
        </header>

        {/* Mobile Bottom Navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-50 border-t bg-background md:hidden">
          <div className="flex items-center justify-around py-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center gap-1 px-3 py-2 text-[11px] font-semibold transition-colors",
                    isActive ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <Icon className="size-6" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -right-1 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] text-destructive-foreground">
                      {item.badge}
                    </span>
                  )}
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Main Content */}
        <main className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-6">{children}</main>

        {/* Footer — extra bottom padding on mobile so it clears the fixed bottom nav */}
        <div className="pb-16 md:pb-0">
          <Footer tabBar={false} />
        </div>
      </div>
    </ProtectedRoute>
  )
}
