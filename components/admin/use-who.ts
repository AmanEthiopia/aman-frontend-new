"use client"

import { useAuth } from "@/contexts/auth-context"

/** Who is using the admin area: super admin, staff or channel partner */
export type Who = "super" | "staff" | "partner"

export function useWho(): Who | null {
  const { userProfile } = useAuth()
  const role = userProfile?.role
  if (role?.is_super_admin) return "super"
  if (role?.is_admin) return "staff"
  if (role?.is_partner) return "partner"
  return null
}
