"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import type { LucideIcon } from "lucide-react"
import { Calendar, Hotel, Home, Map, MessageSquare, Heart, Sparkles, User } from "@/components/brand/icons"
import { useAuth } from "@/contexts/auth-context"
import { FEATURES } from "@/lib/config/features"
import { cn } from "@/lib/utils"

type Tab = { href: string; label: string; icon: LucideIcon; match?: (path: string) => boolean }

/**
 * Bottom tabs on phones (app design: Home, Bookings, Itinerary, Messages,
 * Wishlist). Guests get Explore, Stays, Planner, Wishlist and Sign in.
 * Slides away while scrolling down, back on the way up.
 */
export function MobileTabBar() {
  const pathname = usePathname() ?? "/"
  const { isAuthenticated, userProfile } = useAuth()
  const isProvider = userProfile?.role?.is_provider ?? false
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const y = window.scrollY
        const delta = y - lastY.current
        if (Math.abs(delta) > 6) {
          // Always show near the top and at the very bottom of the page
          const atEnd = window.innerHeight + y >= document.documentElement.scrollHeight - 4
          setHidden(delta > 0 && y > 120 && !atEnd)
          lastY.current = y
        }
      })
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  const home: Tab = { href: "/", label: isAuthenticated ? "Home" : "Explore", icon: Home, match: (p) => p === "/" }
  const tabs: Tab[] = isProvider
    ? [
        home,
        { href: "/hotels", label: "Stays", icon: Hotel },
        { href: "/provider", label: "Dashboard", icon: User, match: (p) => p.startsWith("/provider") },
      ]
    : isAuthenticated
      ? [
          home,
          { href: "/bookings", label: "Bookings", icon: Calendar },
          ...(FEATURES.ITINERARY ? [{ href: "/itinerary", label: "Itinerary", icon: Map }] : []),
          ...(FEATURES.MESSAGING ? [{ href: "/messages", label: "Messages", icon: MessageSquare }] : []),
          { href: "/wishlist", label: "Wishlist", icon: Heart },
        ]
      : [
          home,
          { href: "/hotels", label: "Stays", icon: Hotel },
          ...(FEATURES.AI_PLANNER ? [{ href: "/planner", label: "Planner", icon: Sparkles }] : []),
          { href: "/wishlist", label: "Wishlist", icon: Heart },
          { href: "/login", label: "Sign in", icon: User, match: (p) => p === "/login" || p === "/register" },
        ]

  return (
    <nav
      aria-label="App tabs"
      data-tab-bar
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 bg-background/95 shadow-[0_-1px_0_var(--border)] backdrop-blur-md transition-transform duration-300 ease-[cubic-bezier(.2,.7,.2,1)] motion-reduce:transition-none md:hidden",
        hidden && "translate-y-full",
      )}
      style={{ paddingBottom: "max(env(safe-area-inset-bottom), 10px)" }}
    >
      <ul className="flex justify-around px-2 pt-2.5">
        {tabs.map((t) => {
          const active = t.match ? t.match(pathname) : pathname === t.href || pathname.startsWith(`${t.href}/`)
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl py-1 text-[11px] font-semibold transition-[color,transform] active:scale-95",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <t.icon className="size-6" />
                {t.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
