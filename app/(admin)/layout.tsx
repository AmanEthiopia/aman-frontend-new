"use client"

import type { ReactNode } from "react"
import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Building2, Flag, LayoutDashboard, Lock, LogOut, Menu, MessageCircle, Quote, Receipt, Users } from "lucide-react"
import { Crown, Shield, Home, ChevronDown } from "@/components/brand/icons"
import { AlgaAleWordmark } from "@/components/brand/alga-ale-logo"
import { cn } from "@/lib/utils"
import { getMediaUrl } from "@/lib/utils/media"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/contexts/auth-context"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { useWho, type Who } from "@/components/admin/use-who"

interface NavItem {
  href: string
  label: string
  icon: typeof LayoutDashboard
  for: Who[]
}

const ALL: Who[] = ["super", "staff", "partner"]
const STAFF: Who[] = ["super", "staff"]

// Only pages that exist. Routine data (users, listings, content) is managed in the Django admin.
const sidebarItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, for: STAFF },
  { href: "/admin/clients", label: "Clients", icon: Building2, for: ALL },
  { href: "/admin/reports", label: "Reports and disputes", icon: Flag, for: STAFF },
  { href: "/admin/verifications", label: "Verifications", icon: Shield, for: STAFF },
  { href: "/admin/stays", label: "Stays and commission", icon: Receipt, for: STAFF },
  { href: "/admin/private-stays", label: "Private stays", icon: Lock, for: STAFF },
  { href: "/admin/testimonials", label: "Testimonials", icon: Quote, for: STAFF },
  { href: "/admin/featured", label: "Featured", icon: Crown, for: STAFF },
  { href: "/admin/team", label: "Team and partners", icon: Users, for: ["super"] },
  { href: "/messages", label: "Messages", icon: MessageCircle, for: ["partner"] },
]

const ROLE_LABEL: Record<Who, string> = { super: "Super admin", staff: "Staff", partner: "Channel partner" }

function SidebarNav({ who, onItemClick }: { who: Who; onItemClick?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="space-y-1 px-3 pb-6">
      {sidebarItems
        .filter((item) => item.for.includes(who))
        .map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onItemClick}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "go flex items-center gap-3 rounded-[14px] px-4 py-2.5 text-[15px] font-medium",
                isActive ? "bg-white text-forest" : "text-white/80 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {who === "partner" && item.href === "/admin/clients" ? "My clients" : item.label}
            </Link>
          )
        })}
    </nav>
  )
}

function SidebarPanel({ who, onItemClick }: { who: Who; onItemClick?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-forest text-white">
      <div className="flex items-center gap-3 px-6 pb-6 pt-7">
        <Link href="/" aria-label="Alga Alle home" onClick={onItemClick}>
          <AlgaAleWordmark size={30} reverse />
        </Link>
      </div>
      <p className="mx-6 mb-4 inline-flex w-fit rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-mint">
        {ROLE_LABEL[who]}
      </p>
      <SidebarNav who={who} onItemClick={onItemClick} />
      <div className="mt-auto px-6 pb-7">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/70 hover:text-white" onClick={onItemClick}>
          <Home className="h-4 w-4" />
          Back to Alga Alle
        </Link>
      </div>
    </div>
  )
}

function AdminLayoutContent({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { userProfile, logout } = useAuth()
  const who = useWho()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Partners only have their clients and their messages
  const partnerElsewhere = who === "partner" && !pathname.startsWith("/admin/clients")
  useEffect(() => {
    if (partnerElsewhere) router.replace("/admin/clients")
  }, [partnerElsewhere, router])

  if (!who || partnerElsewhere) return null

  const first = userProfile?.user?.first_name || ""
  const last = userProfile?.user?.last_name || ""

  return (
    <div className="min-h-screen bg-background lg:flex">
      {/* Sidebar, wide screens */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 p-3 lg:block">
        <div className="h-full overflow-y-auto rounded-3xl">
          <SidebarPanel who={who} />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 bg-background/90 backdrop-blur">
          <div className="flex h-16 items-center justify-between px-4 md:px-8">
            <div className="flex items-center gap-2 lg:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="Open the menu">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 border-0 p-0">
                  <SheetTitle className="sr-only">Menu</SheetTitle>
                  <SidebarPanel who={who} onItemClick={() => setMobileMenuOpen(false)} />
                </SheetContent>
              </Sheet>
              <Link href="/" aria-label="Alga Alle home">
                <AlgaAleWordmark size={26} />
              </Link>
            </div>
            <div className="hidden lg:block" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 rounded-full px-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={getMediaUrl(userProfile?.profile?.profile_photo)} />
                    <AvatarFallback className="bg-forest text-white">
                      {first[0] || "A"}
                      {last[0] || ""}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-sm font-medium md:inline">{first || "Account"}</span>
                  <ChevronDown className="hidden h-4 w-4 md:inline" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>
                      {first} {last}
                    </span>
                    <span className="text-xs font-normal text-muted-foreground">{userProfile?.user?.email}</span>
                    <span className="mt-1 text-xs font-normal text-primary">{ROLE_LABEL[who]}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/home">
                    <Home className="mr-2 h-4 w-4" />
                    Switch to traveler
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="px-4 pb-16 pt-2 md:px-8">{children}</main>
      </div>
    </div>
  )
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute requireRole="team">
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </ProtectedRoute>
  )
}
