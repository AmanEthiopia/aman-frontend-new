import { toast } from "sonner"
import { listingActionError } from "@/lib/utils/errors"

/** Why publishing failed. When the provider profile is unfinished, offer a button to go and finish it. */
export function toastPublishError(err: unknown, fallback = "We couldn't publish this listing. Please try again.") {
  const data = err && typeof err === "object" && "data" in err ? (err as { data?: { profile_incomplete?: boolean } }).data : undefined
  const message = listingActionError(err, fallback)
  if (data?.profile_incomplete) {
    toast.error(message, {
      duration: 15000,
      action: { label: "Complete profile", onClick: () => (window.location.href = "/provider/settings") },
    })
    return
  }
  toast.error(message)
}

/** Why deleting failed, in the server's words (for example: it has bookings, so unpublish it instead). */
export function toastDeleteError(err: unknown, fallback = "We couldn't delete this listing. Please try again.") {
  toast.error(listingActionError(err, fallback))
}
