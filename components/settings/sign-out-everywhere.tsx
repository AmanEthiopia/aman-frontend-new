"use client"

import { useState } from "react"
import { LogOut } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/contexts/auth-context"
import { logoutEverywhere } from "@/lib/api/auth"

export function SignOutEverywhere() {
  const { logout } = useAuth()
  const [busy, setBusy] = useState(false)

  const signOut = async () => {
    setBusy(true)
    try {
      await logoutEverywhere()
      logout()
    } catch {
      toast.error("Couldn't sign out your devices. Please try again.")
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Your devices</CardTitle>
        <CardDescription>
          Lost a phone, or used a shared computer? Sign out everywhere, this device included. Other devices lose access
          within an hour.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="outline" onClick={signOut} disabled={busy}>
          <LogOut className="mr-2 h-4 w-4" />
          {busy ? "Signing out…" : "Sign out of all devices"}
        </Button>
      </CardContent>
    </Card>
  )
}
