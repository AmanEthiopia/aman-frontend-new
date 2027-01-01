"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { ArrowLeft, Plus, Search } from "lucide-react"
import { AdminCard, AdminPageHeader } from "@/components/admin/page-header"
import { ClientCard, Empty } from "@/components/admin/client-card"
import { RoleChip, SuperOnly } from "@/components/admin/team-bits"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value"
import {
  assignClient,
  changeTeamRole,
  getTeamMember,
  removeTeamMember,
  searchOwners,
  unassignClient,
  type OwnerOption,
  type TeamMemberDetail,
} from "@/lib/api/team"

export default function TeamMemberPage() {
  return (
    <SuperOnly>
      <Member />
    </SuperOnly>
  )
}

function Member() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [member, setMember] = useState<TeamMemberDetail | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      setMember(await getTeamMember(id))
    } catch {
      setFailed(true)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const act = async (fn: () => Promise<unknown>, done: string) => {
    setBusy(true)
    try {
      await fn()
      toast.success(done)
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setBusy(false)
    }
  }

  const back = (
    <Link href="/admin/team" className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" /> Team and partners
    </Link>
  )

  if (failed) return <>{back}<Empty title="We couldn’t load this person" text="They may no longer have access." onRetry={load} /></>
  if (!member) return <>{back}<div className="bed-skeleton h-48 rounded-3xl" /></>

  const partner = member.role === "partner"
  const remove = async () => {
    setBusy(true)
    try {
      await removeTeamMember(member.id)
      toast.success(`${member.name} no longer has access`)
      router.push("/admin/team")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn’t remove access. Please try again.")
      setBusy(false)
    }
  }

  return (
    <>
      {back}
      <AdminPageHeader
        eyebrow={<RoleChip role={member.role} />}
        title={member.name}
        actions={
          <>
            <Button
              variant="outline"
              disabled={busy}
              className="h-11 rounded-[14px] bg-background"
              onClick={() =>
                act(() => changeTeamRole(member.id, partner ? "staff" : "partner"), partner ? "Now staff" : "Now a channel partner")
              }
            >
              Make {partner ? "staff" : "channel partner"}
            </Button>
            {confirmRemove ? (
              <Button variant="destructive" disabled={busy} className="h-11 rounded-[14px]" onClick={remove}>
                Yes, remove access{partner && member.clients.length ? ` and ${member.clients.length} clients` : ""}
              </Button>
            ) : (
              <Button variant="ghost" disabled={busy} className="h-11 rounded-[14px] text-destructive" onClick={() => setConfirmRemove(true)}>
                Remove access
              </Button>
            )}
          </>
        }
      >
        {member.email}
      </AdminPageHeader>

      {partner ? (
        <>
          <AssignOwner partnerId={member.id} assigned={member.clients.map((c) => c.id)} onAssigned={load} />
          <h2 className="mb-3 mt-8 text-2xl">
            Clients <span className="text-muted-foreground">({member.clients.length})</span>
          </h2>
          {member.clients.length === 0 ? (
            <Empty title="No clients yet" text="Search for a property owner above and assign them." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {member.clients.map((c) => (
                <ClientCard
                  key={c.id}
                  client={c}
                  action={
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => act(() => unassignClient(member.id, c.id), `${c.business_name} removed`)}
                      className="text-sm font-medium text-destructive hover:underline"
                    >
                      Remove from {member.name.split(" ")[0]}
                    </button>
                  }
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <AdminCard>
          <p className="text-muted-foreground">
            Staff see every admin page and every property owner, so they don’t get clients assigned. They can’t add people.
          </p>
        </AdminCard>
      )}
    </>
  )
}

function AssignOwner({ partnerId, assigned, onAssigned }: { partnerId: string; assigned: string[]; onAssigned: () => Promise<void> }) {
  const [search, setSearch] = useState("")
  const query = useDebouncedValue(search, 300)
  const [owners, setOwners] = useState<OwnerOption[] | null>(null)
  const [busy, setBusy] = useState<string | null>(null)

  useEffect(() => {
    let live = true
    searchOwners(query)
      .then((rows) => live && setOwners(rows))
      .catch(() => live && setOwners([]))
    return () => {
      live = false
    }
  }, [query])

  const assign = async (o: OwnerOption) => {
    setBusy(o.id)
    try {
      await assignClient(partnerId, o.id)
      toast.success(`${o.business_name} assigned`)
      await onAssigned()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn’t assign. Please try again.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <AdminCard>
      <h2 className="text-xl">Assign a property owner</h2>
      <p className="mb-4 text-sm text-muted-foreground">The partner sees all of this owner’s listings, including ones added later.</p>
      <div className="relative mb-3 max-w-md">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by business, name or email"
          aria-label="Search property owners"
          className="h-12 rounded-[14px] pl-11"
        />
      </div>
      {!owners ? (
        <div className="bed-skeleton h-24 rounded-2xl" />
      ) : owners.length === 0 ? (
        <p className="text-sm text-muted-foreground">No property owners match.</p>
      ) : (
        <ul className="divide-y rounded-2xl bg-muted/50">
          {owners.map((o) => {
            const mine = assigned.includes(o.id)
            return (
              <li key={o.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.business_name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {o.email}
                    {o.partners.length > 0 && ` · with ${o.partners.join(", ")}`}
                  </p>
                </div>
                {mine ? (
                  <span className="text-sm text-muted-foreground">Assigned</span>
                ) : (
                  <Button
                    size="sm"
                    disabled={busy === o.id}
                    onClick={() => assign(o)}
                    className="gap-1.5 rounded-[12px] bg-forest text-white hover:bg-forest-raised"
                  >
                    <Plus className="h-4 w-4" /> Assign
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </AdminCard>
  )
}
