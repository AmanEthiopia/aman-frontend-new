"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { toast } from "sonner"
import { ChevronRight, UserPlus } from "lucide-react"
import { AdminCard, AdminPageHeader } from "@/components/admin/page-header"
import { Empty } from "@/components/admin/client-card"
import { RoleChip, SuperOnly } from "@/components/admin/team-bits"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { addTeamMember, getTeam, type TeamMember } from "@/lib/api/team"

export default function TeamPage() {
  return (
    <SuperOnly>
      <Team />
    </SuperOnly>
  )
}

function Team() {
  const [people, setPeople] = useState<TeamMember[] | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setPeople(await getTeam())
    } catch {
      setFailed(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <>
      <AdminPageHeader eyebrow="Super admin" title="Team and partners">
        Staff see every admin page and every property owner. Channel partners see only the owners you assign to them:
        their listings, bookings without guest names, and reviews, and they can message them. Revenue sharing is agreed
        separately.
      </AdminPageHeader>

      <AddPerson onAdded={load} />

      <h2 className="mb-3 mt-8 text-2xl">People with access</h2>
      {failed ? (
        <Empty title="We couldn’t load the team" text="Check your connection and try again." onRetry={load} />
      ) : !people ? (
        <div className="bed-skeleton h-40 rounded-3xl" />
      ) : (
        <AdminCard className="p-0 md:p-0">
          <ul className="divide-y">
            {people.map((p) => {
              const row = (
                <>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-semibold text-white">
                    {p.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-sm text-muted-foreground">{p.email}</p>
                  </div>
                  {p.role === "partner" && (
                    <span className="hidden text-sm text-muted-foreground sm:inline">
                      {p.clients} client{p.clients === 1 ? "" : "s"}
                    </span>
                  )}
                  <RoleChip role={p.role} />
                </>
              )
              return (
                <li key={p.id}>
                  {p.role === "super_admin" ? (
                    <div className="flex items-center gap-4 px-5 py-4 md:px-6">
                      {row}
                      <span className="w-4" />
                    </div>
                  ) : (
                    <Link href={`/admin/team/${p.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/60 md:px-6">
                      {row}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </AdminCard>
      )}
    </>
  )
}

function AddPerson({ onAdded }: { onAdded: () => void }) {
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<"partner" | "staff">("partner")
  const [busy, setBusy] = useState(false)

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      await addTeamMember(email.trim(), role)
      toast.success(role === "partner" ? "Partner added. Now assign their clients." : "Staff member added.")
      setEmail("")
      onAdded()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn’t add them. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  return (
    <AdminCard>
      <form onSubmit={add} className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl">Add someone</h2>
          <p className="text-sm text-muted-foreground">They need an Alga Alle account first. Ask them to sign up, then add their email here.</p>
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            aria-label="Email"
            className="h-12 rounded-[14px] md:max-w-sm"
          />
          <div role="radiogroup" aria-label="Role" className="inline-flex rounded-[14px] bg-muted p-1">
            {(["partner", "staff"] as const).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={role === r}
                onClick={() => setRole(r)}
                className={cn(
                  "seg rounded-[11px] px-4 py-2 text-sm font-medium",
                  role === r ? "bg-forest text-white" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {r === "partner" ? "Channel partner" : "Staff"}
              </button>
            ))}
          </div>
          <Button type="submit" disabled={busy || !email.trim()} className="go h-12 gap-2 rounded-[14px] bg-forest px-5 text-white hover:bg-forest-raised">
            <UserPlus className="h-4 w-4" /> Add
          </Button>
        </div>
      </form>
    </AdminCard>
  )
}
