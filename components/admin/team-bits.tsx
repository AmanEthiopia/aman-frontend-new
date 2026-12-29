"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import type { TeamRole } from "@/lib/api/team"
import { useWho } from "./use-who"
import { Empty } from "./client-card"

const ROLE: Record<TeamRole, [string, string]> = {
  super_admin: ["Super admin", "bg-forest text-white"],
  staff: ["Staff", "bg-mint-soft text-forest dark:bg-forest-raised dark:text-mint"],
  partner: ["Channel partner", "bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-200"],
}

export function RoleChip({ role }: { role: TeamRole }) {
  const [label, tone] = ROLE[role]
  return <span className={cn("shrink-0 rounded-full px-3 py-1 text-xs font-semibold", tone)}>{label}</span>
}

/** Only super admins add people and assign clients */
export function SuperOnly({ children }: { children: ReactNode }) {
  const who = useWho()
  if (who !== "super") {
    return <Empty title="For super admins" text="Only super admins add staff and partners. Ask one if you need a change." />
  }
  return <>{children}</>
}
