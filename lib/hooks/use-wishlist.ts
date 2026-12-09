"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { useAuth } from "@/contexts/auth-context"
import { checkWishlist, toggleWishlist, type WishlistItemType } from "@/lib/api/wishlists"

/**
 * Saved state for one listing, backed by the traveler's real wishlist
 * (the same list shown under Wishlist in their account).
 */
export function useWishlist(itemType: WishlistItemType, itemId: string | undefined | null) {
  const { isAuthenticated } = useAuth()
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || !itemId) {
      setSaved(false)
      return
    }
    let cancelled = false
    checkWishlist(itemType, itemId)
      .then((r) => !cancelled && setSaved(Boolean(r?.is_wishlisted)))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, itemType, itemId])

  const toggle = useCallback(async () => {
    if (!itemId || busy) return
    if (!isAuthenticated) {
      toast.info("Sign in to save this to your wishlist")
      return
    }
    const before = saved
    setSaved(!before)
    setBusy(true)
    try {
      const r = await toggleWishlist(itemType, itemId)
      setSaved(r.is_wishlisted)
      toast.success(r.is_wishlisted ? "Saved to your wishlist" : "Removed from your wishlist")
    } catch {
      setSaved(before)
      toast.error("We couldn't update your wishlist. Please try again.")
    } finally {
      setBusy(false)
    }
  }, [busy, isAuthenticated, itemId, itemType, saved])

  return { saved, toggle, busy }
}
