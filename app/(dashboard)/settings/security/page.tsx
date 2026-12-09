"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Key, Lock } from "lucide-react"
import { toast } from "sonner"
import { PrivateServiceOffer } from "@/components/booking/private-stay"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { SignOutEverywhere } from "@/components/settings/sign-out-everywhere"
import { useAuth } from "@/contexts/auth-context"
import { updateMyProfile } from "@/lib/api/users"

export default function SecuritySettingsPage() {
  const { userProfile, refreshUser } = useAuth()
  const [saving, setSaving] = useState(false)
  const privateStays = userProfile?.profile?.private_stays

  const changePrivateStays = async (next: boolean) => {
    setSaving(true)
    try {
      await updateMyProfile({ private_stays: next })
      await refreshUser()
      toast.success(next ? "New bookings will be private" : "New bookings will show your name to the provider")
    } catch {
      toast.error("Couldn't save this. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/settings" aria-label="Back to settings">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Security & Privacy</h1>
          <p className="text-muted-foreground">Decide who can see you, and protect your account</p>
        </div>
      </div>

      {privateStays !== undefined && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Private stays
            </CardTitle>
            <CardDescription>For guests who don&apos;t want their place and dates known.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Label htmlFor="private_stays">Make all my new bookings private</Label>
                <p className="mt-1 text-sm text-muted-foreground">
                  You can also choose this for one booking at a time, when you book or later in My Bookings.
                </p>
              </div>
              <Switch id="private_stays" checked={privateStays} disabled={saving} onCheckedChange={changePrivateStays} />
            </div>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>Providers see &ldquo;Private guest&rdquo; instead of your name, email and phone.</li>
              <li>They can open your name only for a confirmed booking, around check-in. We record it and tell you.</li>
              <li>Your name is hidden in your reviews and messages.</li>
              <li>After the stay, providers can&apos;t open your name any more. It stays in our own records.</li>
              <li>A few authorised people at Alga Alle can open your name to look after you. You see it on your booking.</li>
              <li>Paying ahead by telebirr or bank transfer usually shows the provider your name.</li>
            </ul>
            <PrivateServiceOffer />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            Password
          </CardTitle>
          <CardDescription>
            Use a password you don&apos;t use anywhere else, and never share a verification code. We will not ask for it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" asChild>
            <Link href="/settings/change-password">Change password</Link>
          </Button>
        </CardContent>
      </Card>

      <SignOutEverywhere />
    </div>
  )
}
