"use client"

import type React from "react"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"
import { Spinner } from "@/components/ui/spinner"

interface ProtectedRouteProps {
  children: React.ReactNode
  /** "team": staff, super admins and channel partners */
  requireRole?: "provider" | "admin" | "team"
}

function allowed(role: { is_provider?: boolean; is_admin?: boolean; is_partner?: boolean } | undefined, need?: string) {
  if (need === "provider") return !!role?.is_provider
  if (need === "admin") return !!role?.is_admin
  if (need === "team") return !!(role?.is_admin || role?.is_partner)
  return true
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, isAuthReady, userProfile } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthReady) return

    if (!isAuthenticated) {
      router.push("/login")
      return
    }

    if (!allowed(userProfile?.role, requireRole)) {
      router.push("/home")
      return
    }
  }, [isAuthenticated, isAuthReady, userProfile, requireRole, router])

  if (!isAuthReady || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner className="h-8 w-8" />
        <span className="ml-2 text-muted-foreground">Loading...</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  if (!allowed(userProfile?.role, requireRole)) {
    return null
  }

  return <>{children}</>
}
