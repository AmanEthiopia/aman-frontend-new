"use client"

import { Suspense } from "react"
import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AuthShell } from "@/components/auth/auth-shell"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Mail, AlertCircle, CheckCircle, Clock } from "lucide-react"
import { Loader2 } from "@/components/brand/bed-loader"
import { verifyEmail, resendVerification } from "@/lib/api/auth"
import { friendlyError } from "@/lib/utils/errors"

function VerifyEmailForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const emailParam = searchParams.get("email")
  const redirectParam = searchParams.get("redirect") || undefined

  const [email, setEmail] = useState(emailParam || "")
  const [otpCode, setOtpCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)

    if (!email || !otpCode) {
      setError("Please provide both email and verification code")
      return
    }

    setIsLoading(true)

    try {
      await verifyEmail(email, otpCode)
      setSuccess(true)

      setTimeout(() => {
        const loginUrl = `/login?email=${encodeURIComponent(email)}${redirectParam ? `&redirect=${encodeURIComponent(redirectParam)}` : ""}`
        router.push(loginUrl)
      }, 2000)
    } catch (err: any) {
      setError(friendlyError(err, "Verification failed. Please check the code and try again."))
    } finally {
      setIsLoading(false)
    }
  }

  const handleResend = async () => {
    if (!email) {
      setError("Please enter your email address")
      return
    }

    setIsResending(true)
    setError(null)
    setResendSuccess(false)

    try {
      await resendVerification(email)
      setResendSuccess(true)

      setTimeout(() => {
        setResendSuccess(false)
      }, 5000)
    } catch (err: any) {
      setError(friendlyError(err, "Failed to resend verification code. Please try again."))
    } finally {
      setIsResending(false)
    }
  }

  if (success) {
    return (
      <AuthShell title="Email verified." description="Your account has been successfully verified">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">You can now log in to your Alga Alle account</p>
          <Button asChild className="w-full">
            <Link href={`/login?email=${encodeURIComponent(email)}${redirectParam ? `&redirect=${encodeURIComponent(redirectParam)}` : ""}`}>Go to Login</Link>
          </Button>
        </div>
    </AuthShell>
    )
  }

  return (
    <AuthShell title="Verify your email." description="Enter the 6-digit code sent to your email">
      <div>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {resendSuccess && (
          <Alert className="mb-4 border-primary/30 bg-accent">
            <CheckCircle className="h-4 w-4 text-primary" />
            <AlertDescription className="text-primary">
              Verification code sent! Please check your email.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError(null)
                }}
                className="pl-10"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="otpCode">Verification Code</Label>
            <Input
              id="otpCode"
              name="otpCode"
              type="text"
              placeholder="123456"
              value={otpCode}
              onChange={(e) => {
                setOtpCode(e.target.value)
                setError(null)
              }}
              maxLength={6}
              pattern="[0-9]{6}"
              required
              disabled={isLoading}
              className="text-center text-2xl tracking-widest"
            />
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Code expires in 15 minutes
            </p>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify Email"
            )}
          </Button>
        </form>

        <div className="mt-6 text-center space-y-2">
          <p className="text-sm text-muted-foreground">Didn't receive the code?</p>
          <Button
            variant="outline"
            onClick={handleResend}
            disabled={isResending || !email}
            className="w-full bg-transparent"
          >
            {isResending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Resend Code"
            )}
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          <Link href="/login" className="text-primary hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
  </AuthShell>
  )
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-forest" />}>
          <VerifyEmailForm />
        </Suspense>
  )
}
